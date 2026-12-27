import { useState } from '@wordpress/element';
import { Link, useParams } from 'react-router-dom';
import styled from '@emotion/styled';
import {
	Aside,
	Button,
	ButtonRow,
	Card,
	Chip,
	DefinitionList,
	EmptyState,
	Icon,
	Notice,
	OptionList,
	Section,
	PanelSkeleton,
	Split,
} from '../components';
import { TypePicker } from '../features/export';
import { JobFile, JobModal, JobNote } from '../features/jobs';
import { SendModal } from '../features/send';
import theme from '../styles/theme';
import { useModules } from '../hooks/useModules';
import { useStartExport } from '../hooks/useStartExport';
import { useRunningJob } from '../hooks/useJob';
import { useSettings } from '../hooks/useSettings';
import { downloadUrl } from '../api/packages';
import { __, _n, sprintf } from '@wordpress/i18n';
import { formatBytes, typeLabel } from '../helpers';
import { moduleExportProgress } from '../helpers/jobProgress';

const ModuleDetailPage = () => {
	const { module: moduleId } = useParams();
	const { data: modules = [], isLoading } = useModules();
	const startExport = useStartExport();
	// null = untouched, which means every type. Once the user unchecks one it
	// becomes an explicit list.
	const [ selected, setSelected ] = useState( null );
	// Ids picked inside a type, keyed by type. A type with no entry goes whole.
	const [ picks, setPicks ] = useState( {} );
	// The modal owns the wait; dismissing it leaves the result on the page.
	const [ showBuild, setShowBuild ] = useState( false );
	const [ sending, setSending ] = useState( false );
	const { data: settings } = useSettings();
	const live = useRunningJob(
		( record ) => 'export' === record.type && moduleId === record.module_id,
		`export-${ moduleId }`,
		startExport.isPending
	);

	if ( isLoading ) {
		return <PanelSkeleton tiles={ 3 } lines={ 5 } panels={ 2 } />;
	}

	const item = modules.find( ( candidate ) => candidate.id === moduleId );

	if ( ! item ) {
		return (
			<EmptyState
				icon="warning"
				title={ __( 'Module not found', 'transtrix' ) }
				description={ __(
					'This module isn’t available here. Its plugin may need to be activated.',
					'transtrix'
				) }
				action={
					<Button as={ Link } to="/">
						{ __( 'Back to export', 'transtrix' ) }
					</Button>
				}
			/>
		);
	}

	const counts = item.counts || {};
	const types = item.post_types || Object.keys( counts );
	const dependents = item.dependent_post_types || [];
	const taxonomies = item.taxonomies || [];
	const typeLabels = item.type_labels || {};
	const label = ( slug ) => typeLabel( typeLabels, slug );
	const chosen = selected ?? types;
	const narrowed = chosen.filter(
		( type ) => ( picks[ type ] || [] ).length
	);
	const whole = chosen.filter( ( type ) => ! ( picks[ type ] || [] ).length );
	const postIds = narrowed.flatMap( ( type ) => picks[ type ] );
	const total =
		whole.reduce(
			( sum, type ) => sum + Number( counts[ type ] || 0 ),
			0
		) + postIds.length;
	const job = startExport.data;
	const buildState =
		( startExport.isIdle && 'confirm' ) ||
		( startExport.isPending && 'running' ) ||
		( startExport.isError && 'error' ) ||
		'done';

	const rows = chosen.map( ( type ) => ( {
		key: type,
		label: label( type ),
		count: ( picks[ type ] || [] ).length || Number( counts[ type ] || 0 ),
	} ) );

	const openBuild = () => {
		startExport.reset();
		setShowBuild( true );
	};

	const build = () =>
		startExport.mutate( {
			module_id: item.id,
			post_types: whole,
			post_ids: postIds,
		} );

	// The same build, awaited, for the send modal.
	const buildForSend = async () => {
		const built = await startExport.mutateAsync( {
			module_id: item.id,
			post_types: whole,
			post_ids: postIds,
		} );

		return built.package_id;
	};

	const sendFirst = 'file' !== settings?.send_default;
	const itemCount = rows.reduce( ( sum, row ) => sum + row.count, 0 );

	const toggle = ( type ) =>
		setSelected( ( current ) => {
			const base = current ?? types;

			return base.includes( type )
				? base.filter( ( value ) => value !== type )
				: [ ...base, type ];
		} );

	const setTypePicks = ( type, ids ) =>
		setPicks( ( current ) => ( { ...current, [ type ]: ids } ) );

	return (
		<>
			{ sending && (
				<SendModal
					kind="module"
					moduleId={ item.id }
					what={ item.label }
					sendLabel={ sprintf(
						/* translators: %d: number of items. */
						__( 'Send %d items', 'transtrix' ),
						itemCount
					) }
					logo={ item.id }
					rows={ rows.map( ( row ) => ( {
						key: row.key,
						label: row.label,
						tag: row.count,
					} ) ) }
					build={ buildForSend }
					buildProgress={ moduleExportProgress(
						startExport.isSuccess ? job : live,
						rows,
						label
					) }
					arrivesAs={ __(
						// translators: %s: host name of the other site.
						'It is on %s and nothing is written there yet. Log in there, open Transtrix, then Import, and review what will change.',
						'transtrix'
					) }
					onClose={ () => setSending( false ) }
				/>
			) }
			{ showBuild && (
				<JobModal
					state={ buildState }
					direction="export"
					logo={ item.id }
					sceneLabel={ item.label }
					text={ {
						confirmTitle: sprintf(
							/* translators: %s: module name. */
							__( 'Get ready to export %s', 'transtrix' ),
							item.label
						),
						confirmLead: ( () => {
							const picked = rows.reduce(
								( sum, row ) => sum + row.count,
								0
							);

							return sprintf(
								/* translators: %d: number of items. */
								_n(
									'The %d item you picked goes into one package, with the images and linked items it uses. Nothing on this site changes.',
									'The %d items you picked go into one package, with the images and linked items they use. Nothing on this site changes.',
									picked,
									'transtrix'
								),
								picked
							);
						} )(),
						confirmLabel: __( 'Build package', 'transtrix' ),
						runTitle: sprintf(
							/* translators: %s: module name. */
							__( 'Packing %s', 'transtrix' ),
							item.label
						),
						runLead: __(
							'Each item is copied into the package. Keep this tab open.',
							'transtrix'
						),
						doneTitle: __( 'Package ready', 'transtrix' ),
						doneLead: sprintf(
							/* translators: 1: item count, 2: image count, 3: source name. */
							__(
								'%1$d items and %2$d images from %3$s are in the file, ready to import on another site.',
								'transtrix'
							),
							job?.total ?? job?.counts?.created ?? 0,
							job?.media ?? 0,
							item.label
						),
						failTitle: __( 'Build stopped', 'transtrix' ),
						failLead: __(
							'The package was not written. Nothing on this site changed.',
							'transtrix'
						),
					} }
					rows={ rows.map( ( row ) => ( {
						key: row.key,
						label: row.label,
						tag: row.count,
					} ) ) }
					progress={ moduleExportProgress(
						startExport.isSuccess ? job : live,
						rows,
						label
					) }
					result={
						job && (
							<>
								<JobFile
									name={ job.package_name }
									meta={
										job.size ? formatBytes( job.size ) : ''
									}
								/>
								{ ( !! job.counts?.failed ||
									!! job.counts?.skipped ) && (
									<JobNote>
										{ job.counts.failed
											? sprintf(
													/* translators: %d: items that could not be read. */
													__(
														'%d items could not be read and were left out. Close this to see which ones. The package is still usable.',
														'transtrix'
													),
													job.counts.failed
											  )
											: sprintf(
													/* translators: %d: items left out. */
													__(
														'%d related items were left out because none of the content you selected links to them.',
														'transtrix'
													),
													job.counts.skipped
											  ) }
									</JobNote>
								) }
							</>
						)
					}
					actions={
						<>
							<Button onClick={ () => setShowBuild( false ) }>
								{ __( 'Close', 'transtrix' ) }
							</Button>
							{ job?.package_id && (
								<Button
									as="a"
									data-primary
									variant="primary"
									href={ downloadUrl( job.package_id ) }
									onClick={ () =>
										setTimeout(
											() => setShowBuild( false ),
											400
										)
									}
								>
									<Icon name="download" />
									{ __( 'Download package', 'transtrix' ) }
								</Button>
							) }
						</>
					}
					error={ startExport.error }
					onClose={ () => setShowBuild( false ) }
					onConfirm={ build }
					onRetry={ build }
				/>
			) }
			<Split>
				<div>
					<Section
						title={ sprintf(
							/* translators: %s: module name. */
							__( 'Export from %s', 'transtrix' ),
							item.label
						) }
						sub={ __(
							'Every content type is included until you uncheck it. Open one to pick single items.',
							'transtrix'
						) }
					>
						<OptionList>
							{ types.map( ( type ) => (
								<TypePicker
									key={ type }
									moduleId={ item.id }
									type={ type }
									label={ label( type ) }
									count={ Number( counts[ type ] || 0 ) }
									included={ chosen.includes( type ) }
									picks={ picks[ type ] || [] }
									pickable={
										! ( item.payload_types || [] ).includes(
											type
										)
									}
									onToggle={ () => toggle( type ) }
									onPicks={ ( ids ) =>
										setTypePicks( type, ids )
									}
								/>
							) ) }
						</OptionList>
					</Section>

					{ !! job && ! showBuild && ! sending && (
						<Section style={ { marginTop: 32 } }>
							<Notice tone={ job.counts?.failed ? 'warn' : 'ok' }>
								<p>
									<strong>
										{ sprintf(
											/* translators: 1: package name, 2: item count. */
											__(
												'%1$s is ready — %2$d items.',
												'transtrix'
											),
											job.package_name ||
												__(
													'The package',
													'transtrix'
												),
											job.counts?.created ?? 0
										) }
									</strong>
								</p>
							</Notice>

							{ !! job.failures?.length && (
								<Notice
									tone="danger"
									style={ { marginTop: 16 } }
								>
									<p>
										<strong>
											{ __( 'Failed', 'transtrix' ) }
										</strong>
									</p>
									<ul>
										{ job.failures.map(
											( failure, index ) => (
												<li
													key={ `${ failure.item }-${ index }` }
												>
													<strong>
														{ failure.item }
													</strong>
													: { failure.reason }
												</li>
											)
										) }
									</ul>
								</Notice>
							) }

							{ !! job.package_id && (
								<ButtonRow style={ { marginTop: 16 } }>
									<Button
										as="a"
										variant="primary"
										href={ downloadUrl( job.package_id ) }
									>
										<Icon name="download" />
										{ __(
											'Download package',
											'transtrix'
										) }
									</Button>
									<Button as={ Link } to="/history">
										<Icon name="clock" />
										{ __( 'View in History', 'transtrix' ) }
									</Button>
								</ButtonRow>
							) }
						</Section>
					) }
				</div>

				<Aside
					data-offset
					style={ {
						position: 'sticky',
						top: 48,
						alignSelf: 'start',
					} }
				>
					<Card>
						<h3>{ __( 'This export', 'transtrix' ) }</h3>
						<DefinitionList
							items={ [
								[ __( 'Module', 'transtrix' ), item.label ],
								[
									__( 'Selected content', 'transtrix' ),
									chosen.length ? (
										<Pills>
											{ chosen.map( ( type ) => (
												<Chip key={ type }>
													{ label( type ) }
												</Chip>
											) ) }
										</Pills>
									) : (
										__( 'Nothing selected', 'transtrix' )
									),
								],
								[ __( 'Items', 'transtrix' ), String( total ) ],
								...( job?.size
									? [
											[
												__(
													'Package size',
													'transtrix'
												),
												formatBytes( job.size ),
											],
									  ]
									: [] ),
							] }
						/>
						<ButtonRow
							style={ {
								marginTop: 16,
								flexDirection: sendFirst
									? 'column'
									: 'column-reverse',
								alignItems: 'stretch',
								gap: 8,
							} }
						>
							<Button
								variant={ sendFirst ? 'primary' : 'secondary' }
								size="lg"
								disabled={
									startExport.isPending || ! chosen.length
								}
								onClick={ () => {
									startExport.reset();
									setSending( true );
								} }
							>
								<Icon name="transfer" />
								{ __( 'Send to another site', 'transtrix' ) }
							</Button>
							<Button
								variant={ sendFirst ? 'secondary' : 'primary' }
								size="lg"
								disabled={
									startExport.isPending || ! chosen.length
								}
								onClick={ openBuild }
							>
								<Icon name="archive" />
								{ startExport.isPending
									? __( 'Building package…', 'transtrix' )
									: __( 'Build package', 'transtrix' ) }
							</Button>
						</ButtonRow>
					</Card>
					<Card>
						<h3>
							{ __( 'What travels automatically', 'transtrix' ) }
						</h3>
						<ul data-ticks>
							{ !! dependents.length && (
								<li>
									{ sprintf(
										/* translators: %s: dependent content types, e.g. "Trip packages". */
										__(
											'%s that belong to the content you selected',
											'transtrix'
										),
										dependents.map( label ).join( ', ' )
									) }
								</li>
							) }
							{ !! taxonomies.length && (
								<li>
									{ sprintf(
										/* translators: %s: taxonomy names, e.g. "Destination, Activities, Trip types". */
										__(
											'%s used by the content you selected',
											'transtrix'
										),
										taxonomies.map( label ).join( ', ' )
									) }
								</li>
							) }
							<li>
								{ __(
									'Featured images and gallery attachments',
									'transtrix'
								) }
							</li>
							<li>
								{ __(
									'Links between the items you selected, so they still point at each other on the new site',
									'transtrix'
								) }
							</li>
						</ul>
					</Card>
				</Aside>
			</Split>
		</>
	);
};

const Pills = styled.span`
	display: flex;
	flex-wrap: wrap;
	gap: ${ theme.space.s1 };
	font-family: ${ theme.font.sans };
`;

export default ModuleDetailPage;
