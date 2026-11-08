import { useMemo, useState } from '@wordpress/element';
import styled from '@emotion/styled';
import { useNavigate } from 'react-router-dom';
import {
	Button,
	ButtonRow,
	CopyRow,
	DataTable,
	DefinitionList,
	EmptyState,
	FilterBar,
	Field,
	Icon,
	Modal,
	Notice,
	SearchInput,
	Section,
	Select,
	StatusPill,
	TableSkeleton,
	Tooltip,
} from '../components';
import { RestorePanel } from '../features/whole-site';
import theme from '../styles/theme';
import { useHistory } from '../hooks/useHistory';
import { useModules } from '../hooks/useModules';
import SourceLogo from '../components/SourceLogo';
import { downloadUrl } from '../api/packages';
import {
	useCancelJob,
	useDeleteJob,
	useDeleteJobs,
} from '../hooks/useDeleteJob';
import { useRollback } from '../hooks/useImport';
import { __, _n, sprintf } from '@wordpress/i18n';
import { countLabel, formatBytes, formatDate } from '../helpers';

const TERMINAL = [ 'complete', 'failed', 'cancelled', 'rolled-back' ];

/**
 * Package size in bytes. Module exports record it on the job; a whole-site
 * backup reports it in its counts.
 *
 * @param {Object} row Job record.
 */
const sizeOf = ( row ) => Number( row.size || row.counts?.bytes || 0 );

/**
 * A finished export, or an upload, whose package is still stored on this site.
 *
 * @param {Object} row Job record.
 */
const isDownloadable = ( row ) =>
	[ 'export', 'upload' ].includes( row.type ) &&
	'complete' === row.status &&
	Boolean( row.stored );

/**
 * An upload still arriving, or one that stopped before the whole file did.
 *
 * @param {Object} row Job record.
 */
const isUnfinishedUpload = ( row ) =>
	'upload' === row.type && 'complete' !== row.status;

/**
 * An uploaded package not imported yet, still stored on this site.
 *
 * @param {Object} row Job record.
 */
const isImportable = ( row ) => 'upload' === row.type && isDownloadable( row );

/**
 * A failed or stopped import whose package is still stored, so it can run again.
 *
 * @param {Object} row Job record.
 */
const isRetryable = ( row ) =>
	'import' === row.type &&
	[ 'failed', 'cancelled' ].includes( row.status ) &&
	Boolean( row.stored );

/**
 * A content import that wrote something: finished, or failed part way. Undo
 * needs only its restore point, not the package, so it stays undoable after
 * the uploaded file is deleted.
 *
 * @param {Object} row Job record.
 */
const isUndoable = ( row ) =>
	'import' === row.type &&
	( 'complete' === row.status ||
		( 'failed' === row.status && row.done > 0 ) ) &&
	'full-site' !== row.kind &&
	Boolean( row.package_id );

const formatCount = ( value ) => new Intl.NumberFormat().format( value );

const TYPE_LABELS = {
	export: __( 'Export', 'transtrix' ),
	import: __( 'Import', 'transtrix' ),
	upload: __( 'Upload', 'transtrix' ),
};

const TYPE_ICONS = { export: 'upload', import: 'download', upload: 'archive' };

const HistoryPage = () => {
	const { data: jobs = [], isLoading } = useHistory( 20 );
	const [ showIntro, setShowIntro ] = useState( true );
	const [ search, setSearch ] = useState( '' );
	const [ type, setType ] = useState( 'all' );
	const [ status, setStatus ] = useState( 'all' );
	const [ shown, setShown ] = useState( null );
	const [ doomed, setDoomed ] = useState( null );
	const [ stopping, setStopping ] = useState( null );
	const [ undoing, setUndoing ] = useState( null );
	const [ restoring, setRestoring ] = useState( null );
	const [ selected, setSelected ] = useState( () => new Set() );
	const [ bulkAction, setBulkAction ] = useState( '' );
	const [ bulkConfirm, setBulkConfirm ] = useState( false );
	const remove = useDeleteJob( { onSuccess: () => setDoomed( null ) } );
	const stop = useCancelJob( { onSuccess: () => setStopping( null ) } );
	const rollback = useRollback();
	const removeMany = useDeleteJobs( {
		onSuccess: () => {
			setBulkConfirm( false );
			setSelected( new Set() );
			setBulkAction( '' );
		},
	} );
	const { data: modules = [] } = useModules();
	const navigate = useNavigate();

	// An entire-site package restores here; a module package opens the import.
	const startImport = ( row ) => {
		setShown( null );

		if ( 'full-site' === row.kind ) {
			setRestoring( row );
			return;
		}

		navigate( '/import', {
			state: {
				pkg: {
					package_id: row.package_id,
					filename: row.package_name,
					size: sizeOf( row ),
					kind: row.kind,
				},
			},
		} );
	};

	const importLabel = ( row ) =>
		'full-site' === row.kind
			? __( 'Restore this site', 'transtrix' )
			: __( 'Import package', 'transtrix' );

	const sourceLabel = ( id ) =>
		( 'full-site' === id && __( 'Entire site', 'transtrix' ) ) ||
		modules.find( ( item ) => item.id === id )?.label ||
		id;

	const rows = useMemo( () => {
		const needle = search.trim().toLowerCase();

		return jobs.filter( ( row ) => {
			if ( 'all' !== type && row.type !== type ) {
				return false;
			}

			if ( 'all' !== status && row.status !== status ) {
				return false;
			}

			if ( ! needle ) {
				return true;
			}

			return [
				row.module_id,
				row.type,
				row.status,
				row.package_id,
				row.id,
			]
				.join( ' ' )
				.toLowerCase()
				.includes( needle );
		} );
	}, [ jobs, search, type, status ] );

	// Only finished jobs can be deleted, and only rows the filters show count,
	// so a bulk delete never reaches a row the user cannot see.
	const selectable = rows.filter( ( row ) =>
		TERMINAL.includes( row.status )
	);
	const chosen = selectable.filter( ( row ) => selected.has( row.id ) );
	const allChosen =
		selectable.length > 0 && chosen.length === selectable.length;

	const toggleRow = ( id ) =>
		setSelected( ( current ) => {
			const next = new Set( current );
			if ( next.has( id ) ) {
				next.delete( id );
			} else {
				next.add( id );
			}
			return next;
		} );

	const toggleAll = () =>
		setSelected(
			allChosen
				? new Set()
				: new Set( selectable.map( ( row ) => row.id ) )
		);

	if ( ! isLoading && ! jobs.length ) {
		return (
			<EmptyState
				icon="clock"
				title={ __( 'No exports or imports yet', 'transtrix' ) }
				description={ __(
					'Exports and imports appear here, including ones started from WP-CLI.',
					'transtrix'
				) }
			/>
		);
	}

	const columns = [
		{
			key: 'select',
			width: '1%',
			label: (
				<input
					type="checkbox"
					checked={ allChosen }
					ref={ ( el ) => {
						if ( el ) {
							el.indeterminate = chosen.length > 0 && ! allChosen;
						}
					} }
					disabled={ ! selectable.length }
					onChange={ toggleAll }
					aria-label={ __( 'Select all', 'transtrix' ) }
				/>
			),
			render: ( row ) => (
				<input
					type="checkbox"
					checked={ selected.has( row.id ) }
					disabled={ ! TERMINAL.includes( row.status ) }
					onChange={ () => toggleRow( row.id ) }
					aria-label={ sprintf(
						// translators: 1: what ran, 2: when it started.
						__( 'Select %1$s from %2$s', 'transtrix' ),
						TYPE_LABELS[ row.type ] || row.type,
						formatDate( row.created_at )
					) }
				/>
			),
		},
		{
			key: 'module_id',
			label: __( 'Module', 'transtrix' ),
			sortable: true,
			render: ( row ) => (
				<Tooltip label={ __( 'Show only this source', 'transtrix' ) }>
					<Source
						type="button"
						onClick={ () => setSearch( row.module_id ) }
					>
						<span className="tile" aria-hidden="true">
							<SourceLogo
								moduleId={ row.module_id }
								size={ 28 }
							/>
						</span>
						<span>
							<b>{ sourceLabel( row.module_id ) }</b>
							{ row.package_name && (
								<small>{ row.package_name }</small>
							) }
						</span>
					</Source>
				</Tooltip>
			),
		},
		{
			key: 'type',
			label: __( 'What ran', 'transtrix' ),
			sortable: true,
			render: ( row ) => TYPE_LABELS[ row.type ] || row.type,
		},
		{
			key: 'size',
			label: __( 'Size', 'transtrix' ),
			sortable: true,
			numeric: true,
			sortValue: sizeOf,
			render: ( row ) =>
				sizeOf( row ) ? formatBytes( sizeOf( row ) ) : '—',
		},
		{
			key: 'created_at',
			label: __( 'When', 'transtrix' ),
			sortable: true,
			render: ( row ) => (
				<Nowrap>{ formatDate( row.created_at ) }</Nowrap>
			),
		},
		{
			key: 'status',
			label: __( 'Result', 'transtrix' ),
			sortable: true,
			render: ( row ) => <StatusPill status={ row.status } />,
		},
		{
			key: 'actions',
			label: __( 'Actions', 'transtrix' ),
			// Hug the buttons so they sit under the heading, not far right.
			width: '1%',
			render: ( row ) => (
				<Actions>
					{ isDownloadable( row ) && (
						<Tooltip
							label={ __( 'Download package', 'transtrix' ) }
						>
							<IconButton
								as="a"
								href={ downloadUrl( row.package_id ) }
								aria-label={ __(
									'Download package',
									'transtrix'
								) }
							>
								<Icon name="download" />
							</IconButton>
						</Tooltip>
					) }
					{ ! isDownloadable( row ) && <span aria-hidden="true" /> }
					{ isImportable( row ) && (
						<Tooltip label={ importLabel( row ) }>
							<IconButton
								type="button"
								onClick={ () => startImport( row ) }
								aria-label={ importLabel( row ) }
							>
								<Icon name="play" />
							</IconButton>
						</Tooltip>
					) }
					{ isRetryable( row ) && (
						<Tooltip label={ __( 'Try again', 'transtrix' ) }>
							<IconButton
								type="button"
								onClick={ () => startImport( row ) }
								aria-label={ __( 'Try again', 'transtrix' ) }
							>
								<Icon name="arrow-path" />
							</IconButton>
						</Tooltip>
					) }
					{ ! isImportable( row ) && ! isRetryable( row ) && (
						<span aria-hidden="true" />
					) }
					<Tooltip label={ __( 'View details', 'transtrix' ) }>
						<IconButton
							type="button"
							onClick={ () => setShown( row ) }
							aria-label={ __( 'View details', 'transtrix' ) }
						>
							<Icon name="eye" />
						</IconButton>
					</Tooltip>
					{ TERMINAL.includes( row.status ) && (
						<Tooltip label={ __( 'Delete', 'transtrix' ) }>
							<IconButton
								type="button"
								data-tone="danger"
								onClick={ () => setDoomed( row ) }
								aria-label={ __( 'Delete', 'transtrix' ) }
							>
								<Icon name="trash" />
							</IconButton>
						</Tooltip>
					) }
					{ ! TERMINAL.includes( row.status ) && (
						<Tooltip label={ __( 'Stop', 'transtrix' ) }>
							<IconButton
								type="button"
								data-tone="danger"
								onClick={ () => setStopping( row ) }
								aria-label={ __( 'Stop', 'transtrix' ) }
							>
								<Icon name="x" />
							</IconButton>
						</Tooltip>
					) }
				</Actions>
			),
		},
	];

	return (
		<>
			{ showIntro && (
				<Notice tone="info" onDismiss={ () => setShowIntro( false ) }>
					<p>
						{ __(
							'Every export and import keeps its report, so you can see exactly what changed. Imports can be undone later. Entire site exports also work as backups. Open one to download it or restore this site.',
							'transtrix'
						) }
					</p>
				</Notice>
			) }

			<Section
				title={ __( 'Activity', 'transtrix' ) }
				sub={ __( 'The 20 most recent.', 'transtrix' ) }
			>
				<FilterBar>
					<Field
						label={ __( 'Bulk actions', 'transtrix' ) }
						htmlFor="transtrix-history-bulk"
					>
						<BulkRow>
							<Select
								id="transtrix-history-bulk"
								value={ bulkAction }
								onChange={ ( event ) =>
									setBulkAction( event.target.value )
								}
							>
								<option value="">
									{ __( 'Choose an action', 'transtrix' ) }
								</option>
								<option value="delete">
									{ __( 'Delete', 'transtrix' ) }
								</option>
							</Select>
							<Button
								disabled={ ! bulkAction || ! chosen.length }
								onClick={ () => setBulkConfirm( true ) }
							>
								{ __( 'Apply', 'transtrix' ) }
							</Button>
						</BulkRow>
					</Field>
					<Field
						label={ __( 'Show', 'transtrix' ) }
						htmlFor="transtrix-history-type"
					>
						<Select
							id="transtrix-history-type"
							value={ type }
							onChange={ ( event ) =>
								setType( event.target.value )
							}
						>
							<option value="all">
								{ __( 'All activity', 'transtrix' ) }
							</option>
							<option value="export">
								{ __( 'Exports', 'transtrix' ) }
							</option>
							<option value="import">
								{ __( 'Imports', 'transtrix' ) }
							</option>
							<option value="upload">
								{ __( 'Uploads', 'transtrix' ) }
							</option>
						</Select>
					</Field>
					<Field
						label={ __( 'Result', 'transtrix' ) }
						htmlFor="transtrix-history-status"
					>
						<Select
							id="transtrix-history-status"
							value={ status }
							onChange={ ( event ) =>
								setStatus( event.target.value )
							}
						>
							<option value="all">
								{ __( 'Any result', 'transtrix' ) }
							</option>
							<option value="complete">
								{ __( 'Complete', 'transtrix' ) }
							</option>
							<option value="running">
								{ __( 'Running', 'transtrix' ) }
							</option>
							<option value="failed">
								{ __( 'Failed', 'transtrix' ) }
							</option>
							<option value="rolled-back">
								{ __( 'Undone', 'transtrix' ) }
							</option>
						</Select>
					</Field>
					<Field
						label={ __( 'Search', 'transtrix' ) }
						htmlFor="transtrix-history-search"
						style={ { marginLeft: 'auto', minWidth: 220 } }
					>
						<SearchInput
							id="transtrix-history-search"
							value={ search }
							placeholder={ __(
								'Module or package…',
								'transtrix'
							) }
							onChange={ ( event ) =>
								setSearch( event.target.value )
							}
						/>
					</Field>
				</FilterBar>

				{ isLoading ? (
					<TableSkeleton
						columns={ 7 }
						rows={ 5 }
						caption={ __( 'Loading activity…', 'transtrix' ) }
					/>
				) : (
					<DataTable
						columns={ columns }
						rows={ rows }
						defaultSort={ { key: 'created_at', dir: 'desc' } }
						empty={ __(
							'Nothing matches those filters.',
							'transtrix'
						) }
					/>
				) }
			</Section>

			{ bulkConfirm && (
				<Modal
					title={ sprintf(
						// translators: %d: number of selected items.
						_n(
							'Delete %d item?',
							'Delete %d items?',
							chosen.length,
							'transtrix'
						),
						chosen.length
					) }
					tone="danger"
					confirmLabel={
						removeMany.isPending
							? __( 'Deleting…', 'transtrix' )
							: __( 'Delete', 'transtrix' )
					}
					busy={ removeMany.isPending }
					onConfirm={ () => removeMany.mutate( chosen ) }
					onClose={ () =>
						! removeMany.isPending && setBulkConfirm( false )
					}
				>
					<p>
						{ __(
							'They are removed from History, and any package or uploaded file they kept is deleted from this site. Download anything you still need first. This cannot be undone.',
							'transtrix'
						) }
					</p>
				</Modal>
			) }

			{ doomed && (
				<Modal
					title={
						( 'import' === doomed.type &&
							__( 'Delete this import?', 'transtrix' ) ) ||
						( 'upload' === doomed.type &&
							__( 'Delete this upload?', 'transtrix' ) ) ||
						__( 'Delete this export?', 'transtrix' )
					}
					tone="danger"
					confirmLabel={
						remove.isPending
							? __( 'Deleting…', 'transtrix' )
							: __( 'Delete', 'transtrix' )
					}
					busy={ remove.isPending }
					onConfirm={ () => remove.mutate( doomed ) }
					onClose={ () => ! remove.isPending && setDoomed( null ) }
				>
					<p>
						{ ( 'upload' === doomed.type &&
							__(
								'It is removed from History and the uploaded file is deleted from this site. To import it later, upload it again. This cannot be undone.',
								'transtrix'
							) ) ||
							( doomed.package_id
								? __(
										'It is removed from History and its package file is deleted from this site. Download it first if you still need it. This cannot be undone.',
										'transtrix'
								  )
								: __(
										'It is removed from History. This cannot be undone.',
										'transtrix'
								  ) ) }
					</p>
				</Modal>
			) }

			{ stopping && (
				<Modal
					title={ __( 'Stop this?', 'transtrix' ) }
					tone="danger"
					confirmLabel={
						stop.isPending
							? __( 'Stopping…', 'transtrix' )
							: __( 'Stop', 'transtrix' )
					}
					busy={ stop.isPending }
					onConfirm={ () => stop.mutate( stopping ) }
					onClose={ () => ! stop.isPending && setStopping( null ) }
				>
					<p>
						{ __(
							'Use this when the page that started it was closed. If it is still open in another tab, it stops there too. Nothing on this site is changed, and anything it had prepared is deleted.',
							'transtrix'
						) }
					</p>
				</Modal>
			) }

			{ undoing && (
				<Modal
					title={ __( 'Undo this import?', 'transtrix' ) }
					confirmLabel={
						rollback.isPending
							? __( 'Undoing…', 'transtrix' )
							: __( 'Undo import', 'transtrix' )
					}
					tone="danger"
					busy={ rollback.isPending }
					onClose={ () => ! rollback.isPending && setUndoing( null ) }
					onConfirm={ () =>
						rollback.mutate(
							{
								packageId: undoing.package_id,
								jobId: undoing.id,
							},
							{ onSettled: () => setUndoing( null ) }
						)
					}
				>
					<p>
						{ __(
							'Everything this import created is deleted and everything it changed is restored. Anything you have edited since will be lost. This cannot be undone.',
							'transtrix'
						) }
					</p>
				</Modal>
			) }

			{ shown && (
				<Modal
					title={ TYPE_LABELS[ shown.type ] || shown.type }
					icon={
						<TypeMark aria-hidden="true">
							<Icon
								name={ TYPE_ICONS[ shown.type ] || 'upload' }
							/>
						</TypeMark>
					}
					closeLabel={ __( 'Close', 'transtrix' ) }
					onClose={ () => setShown( null ) }
				>
					<DefinitionList
						items={ [
							[
								__( 'Content', 'transtrix' ),
								<Content key="content">
									<SourceLogo
										moduleId={ shown.module_id }
										size={ 18 }
									/>
									{ sourceLabel( shown.module_id ) }
								</Content>,
								'layers',
							],
							[
								__( 'Started', 'transtrix' ),
								formatDate( shown.created_at ),
								'clock',
							],
							...( shown.finished_at
								? [
										[
											__( 'Finished', 'transtrix' ),
											formatDate( shown.finished_at ),
											'check',
										],
								  ]
								: [] ),
							[
								__( 'Result', 'transtrix' ),
								<StatusPill
									key="status"
									status={ shown.status }
								/>,
								'info',
							],
							...Object.entries( shown.counts || {} ).map(
								( [ key, value ] ) => [
									countLabel( key ),
									'bytes' === key
										? formatBytes( value )
										: formatCount( value ),
									'bytes' === key ? 'database' : 'layers',
								]
							),
							...( shown.size
								? [
										[
											__( 'Package size', 'transtrix' ),
											formatBytes( shown.size ),
											'database',
										],
								  ]
								: [] ),
							...( shown.package_name
								? [
										[
											__( 'File name', 'transtrix' ),
											shown.package_name,
											'archive',
										],
								  ]
								: [] ),
							...( shown.package_path
								? [
										[
											__( 'Stored at', 'transtrix' ),
											<CopyRow
												key="path"
												value={ shown.package_path }
											/>,
											'doc',
										],
								  ]
								: [] ),
							// An upload that never finished: how far it got.
							...( isUnfinishedUpload( shown )
								? [
										[
											__( 'Uploaded', 'transtrix' ),
											sprintf(
												/* translators: 1: bytes received, 2: file size. */
												__(
													'%1$s of %2$s',
													'transtrix'
												),
												formatBytes( shown.done || 0 ),
												formatBytes( shown.total || 0 )
											),
											'archive',
										],
								  ]
								: [] ),
							...( shown.package_id &&
							! shown.stored &&
							! isUnfinishedUpload( shown )
								? [
										[
											__( 'Stored at', 'transtrix' ),
											__(
												'Deleted from this site',
												'transtrix'
											),
											'doc',
										],
								  ]
								: [] ),
						] }
					/>

					{ isDownloadable( shown ) && (
						<ButtonRow style={ { marginTop: 16 } }>
							{ isImportable( shown ) &&
								'full-site' !== shown.kind && (
									<Button
										variant="primary"
										onClick={ () => startImport( shown ) }
									>
										<Icon name="play" />
										{ __( 'Import package', 'transtrix' ) }
									</Button>
								) }
							<Button
								as="a"
								variant={
									isImportable( shown ) &&
									'full-site' !== shown.kind
										? 'secondary'
										: 'primary'
								}
								href={ downloadUrl( shown.package_id ) }
							>
								<Icon name="download" />
								{ __( 'Download package', 'transtrix' ) }
							</Button>
							{ 'full-site' === shown.kind && (
								<Button
									variant="danger"
									onClick={ () => startImport( shown ) }
								>
									<Icon name="undo" />
									{ __( 'Restore this site', 'transtrix' ) }
								</Button>
							) }
						</ButtonRow>
					) }

					{ 'export' === shown.type &&
						isDownloadable( shown ) &&
						'full-site' === shown.kind && (
							<div style={ { marginTop: 12 } }>
								<Notice tone="warn">
									<p>
										{ __(
											'This package is stored on this site. If the server fails, it goes too, so download a copy and keep it somewhere else.',
											'transtrix'
										) }
									</p>
								</Notice>
							</div>
						) }

					{ isRetryable( shown ) && (
						<ButtonRow style={ { marginTop: 16 } }>
							<Button
								variant="primary"
								onClick={ () => startImport( shown ) }
							>
								<Icon name="arrow-path" />
								{ __( 'Try again', 'transtrix' ) }
							</Button>
						</ButtonRow>
					) }

					{ isUndoable( shown ) && (
						<ButtonRow style={ { marginTop: 16 } }>
							<Button
								variant="secondary"
								onClick={ () => {
									setUndoing( shown );
									setShown( null );
								} }
							>
								<Icon name="undo" />
								{ __( 'Undo this import', 'transtrix' ) }
							</Button>
						</ButtonRow>
					) }

					{ !! shown.failures?.length && (
						<FailureList failures={ shown.failures } />
					) }
				</Modal>
			) }

			{ restoring && (
				<RestorePanel
					pkg={ {
						package_id: restoring.package_id,
						filename: restoring.package_name,
						size: sizeOf( restoring ),
					} }
					onBack={ () => setRestoring( null ) }
				/>
			) }
		</>
	);
};

const FAILURE_PREVIEW = 5;

/**
 * Left-out items, showing the first few until expanded.
 * @param {Object} root0
 * @param {Array}  root0.failures
 */
const FailureList = ( { failures } ) => {
	const [ expanded, setExpanded ] = useState( false );
	const visible = expanded ? failures : failures.slice( 0, FAILURE_PREVIEW );

	return (
		<Failures>
			<h3>
				<Icon name="warning" size={ 16 } />
				{ sprintf(
					// translators: %d: number of items left out.
					__( 'Left out (%d)', 'transtrix' ),
					failures.length
				) }
			</h3>
			<ul>
				{ visible.map( ( failure, index ) => (
					<li key={ `${ failure.item }-${ index }` }>
						<span>{ failure.reason }</span>
						<code>{ failure.item }</code>
					</li>
				) ) }
			</ul>
			{ failures.length > FAILURE_PREVIEW && (
				<MoreToggle
					type="button"
					aria-expanded={ expanded }
					onClick={ () => setExpanded( ! expanded ) }
				>
					{ expanded
						? __( 'Show fewer', 'transtrix' )
						: sprintf(
								// translators: %d: total number of items left out.
								__( 'Show all %d', 'transtrix' ),
								failures.length
						  ) }
				</MoreToggle>
			) }
		</Failures>
	);
};

const TypeMark = styled.span`
	display: inline-flex;
	align-items: center;
	justify-content: center;
	flex: none;
	width: 36px;
	height: 36px;
	border-radius: ${ theme.radius };
	background: ${ theme.colors.accentWash };
	color: ${ theme.colors.accent };

	svg {
		width: 20px;
		height: 20px;
	}
`;

const Content = styled.span`
	display: inline-flex;
	align-items: center;
	gap: ${ theme.space.s2 };
	font-weight: 600;
`;

const Failures = styled.section`
	margin-top: ${ theme.space.s4 };
	border: 1px solid ${ theme.colors.border };
	border-radius: ${ theme.radius };
	overflow: hidden;

	h3 {
		display: flex;
		align-items: center;
		gap: ${ theme.space.s2 };
		margin: 0;
		padding: ${ theme.space.s2 } ${ theme.space.s3 };
		font-size: 13px;
		color: ${ theme.status.danger.fg };
		background: ${ theme.status.danger.wash };
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: flex;
		flex-direction: column;
		gap: 2px;
		margin: 0;
		padding: ${ theme.space.s2 } ${ theme.space.s3 };
		font-size: 13px;
		color: ${ theme.colors.fg };
	}

	li + li {
		border-top: 1px solid ${ theme.colors.border };
	}

	code {
		font-family: ${ theme.font.mono };
		font-size: 12px;
		color: ${ theme.colors.mutedFg };
		background: none;
		padding: 0;
	}
`;

const MoreToggle = styled.button`
	display: block;
	width: 100%;
	padding: ${ theme.space.s2 } ${ theme.space.s3 };
	border: 0;
	border-top: 1px solid ${ theme.colors.border };
	background: transparent;
	color: ${ theme.colors.accent };
	font-size: 13px;
	font-weight: 600;
	text-align: left;
	cursor: pointer;

	&:hover {
		background: ${ theme.colors.muted };
	}

	&:focus-visible {
		outline: 2px solid ${ theme.colors.accent };
		outline-offset: -2px;
	}
`;

// Fixed slots (download, import, view, delete) so icons line up row to row
// even when a row lacks an action; empty spans hold the gap.
const Actions = styled.div`
	display: grid;
	grid-template-columns: repeat( 4, 30px );
	align-items: center;
	gap: ${ theme.space.s2 };
	white-space: nowrap;
`;

const BulkRow = styled.div`
	display: flex;
	gap: ${ theme.space.s2 };
`;

const Nowrap = styled.span`
	white-space: nowrap;
`;

/*
 * The source cell is the row's identity: icon, readable name and the file it
 * produced. Clicking it narrows the table to that source.
 */
const Source = styled.button`
	display: flex;
	align-items: center;
	gap: ${ theme.space.s2 };
	padding: 4px 8px 4px 4px;
	margin: -4px 0 -4px -4px;
	border: 0;
	border-radius: ${ theme.radius };
	background: none;
	font: inherit;
	color: inherit;
	text-align: left;
	cursor: pointer;

	.tile {
		display: grid;
		place-items: center;
		flex: none;
		width: 28px;
		height: 28px;
	}

	b {
		display: block;
		font-weight: 600;
	}

	small {
		display: block;
		color: ${ theme.colors.mutedFg };
		font-family: ${ theme.font.mono };
		font-size: 11px;
	}

	&:hover {
		background: ${ theme.colors.bg };
	}

	&:hover .tile {
		background: ${ theme.colors.accent };
		color: ${ theme.colors.onPrimary };
	}

	&:focus-visible {
		outline: 2px solid ${ theme.colors.accent };
		outline-offset: 2px;
	}
`;

const IconButton = styled.button`
	display: grid;
	place-items: center;
	width: 30px;
	height: 30px;
	border: 1px solid ${ theme.colors.border };
	border-radius: ${ theme.radius };
	background: ${ theme.colors.card };
	color: ${ theme.colors.mutedFg };
	cursor: pointer;

	&:hover {
		border-color: ${ theme.colors.borderStrong };
		color: ${ theme.colors.primary };
	}

	&[data-tone='danger']:hover {
		border-color: ${ theme.status.danger.fg };
		color: ${ theme.status.danger.fg };
	}

	&:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	svg {
		width: 16px;
		height: 16px;
	}
`;

export default HistoryPage;
