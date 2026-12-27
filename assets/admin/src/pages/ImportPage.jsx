import { useEffect, useState } from '@wordpress/element';
import { useLocation, useNavigate } from 'react-router-dom';
import styled from '@emotion/styled';
import {
	Aside,
	Button,
	ButtonRow,
	Card,
	DefinitionList,
	Dropzone,
	Icon,
	Modal,
	Notice,
	OptionList,
	OptionRow,
	Skeleton,
	Section,
	PanelSkeleton,
	SiteCard,
	Split,
	StatusPill,
} from '../components';
import { DryRunSummary, ReceiveRow, ReportSummary } from '../features/import';
import { JobModal, JobNote, JobStats } from '../features/jobs';
import { RestorePanel } from '../features/whole-site';
import {
	useDryRun,
	useRollback,
	useRunImport,
	useImportPhase,
	useUploadPackage,
} from '../hooks/useImport';
import { useSettings } from '../hooks/useSettings';
import { __, sprintf } from '@wordpress/i18n';
import { config_ } from '../api/client';
import { Body } from '../features/whole-site/RestorePanel';
import { importProgress } from '../helpers/jobProgress';
import { formatBytes, humanizeMatchKey } from '../helpers';
import theme from '../styles/theme';

const STRATEGIES = [
	{
		value: 'skip',
		title: __( 'Keep what is already here (recommended)', 'transtrix' ),
		description: __(
			'Items that already exist stay exactly as they are. Only new items are added.',
			'transtrix'
		),
	},
	{
		value: 'update',
		title: __( 'Replace with the package version', 'transtrix' ),
		description: __(
			'Items that already exist are overwritten. Edits made on this site to those items are lost.',
			'transtrix'
		),
	},
	{
		value: 'create-new',
		title: __( 'Add everything as a copy', 'transtrix' ),
		description: __(
			'Nothing is overwritten, but items that already exist will appear twice.',
			'transtrix'
		),
	},
];

const ImportPage = () => {
	const { data: settings } = useSettings();
	const upload = useUploadPackage();
	const dryRun = useDryRun();
	const run = useRunImport();
	const rollback = useRollback();

	const [ pkg, setPkg ] = useState( null );
	const [ conflict, setConflict ] = useState( null );
	// Content types this site lacks, left out at the user's request.
	const [ skipped, setSkipped ] = useState( [] );
	const [ confirming, setConfirming ] = useState( null );
	// The whole import, upload to report, happens in one modal.
	const [ open, setOpen ] = useState( false );

	const total = upload.variables?.size || 0;
	const strategy = conflict || settings?.default_conflict || 'skip';
	const preview = dryRun.data;
	const result = run.data;

	const phase = useImportPhase( pkg?.package_id, run.isPending );

	// Blocked only by types this site lacks: the confirm button offers to leave them out.
	const canSkip =
		!! preview?.blockers?.length && !! preview?.skippable?.length;

	const startRun = () =>
		run.mutate( {
			packageId: pkg.package_id,
			conflict: strategy,
			skip_missing: !! skipped.length,
		} );

	const reset = () => {
		setOpen( false );
		setPkg( null );
		setConflict( null );
		setSkipped( [] );
		upload.reset();
		dryRun.reset();
		run.reset();
		rollback.reset();
	};

	// History hands over a package already stored here: skip the upload.
	const { state: handed } = useLocation();
	const navigate = useNavigate();

	useEffect( () => {
		// Wait for settings, so the preview uses the default conflict choice.
		if ( ! handed?.pkg || ! settings ) {
			return;
		}

		// Clear it, so a reload does not reopen the import.
		navigate( '/import', { replace: true, state: null } );
		setPkg( handed.pkg );
		setOpen( true );
		dryRun.mutate( {
			packageId: handed.pkg.package_id,
			conflict: strategy,
		} );
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ handed, settings ] );

	const onFile = ( file ) => {
		setOpen( true );
		upload.mutate( file, {
			onSuccess: ( data ) => {
				setPkg( data );

				// A whole-site archive has no items, so there is nothing for a
				// dry run to preview. It gets the preflight instead.
				if ( 'full-site' !== data.kind ) {
					dryRun.mutate( {
						packageId: data.package_id,
						conflict: strategy,
					} );
				}
			},
		} );
	};

	// A package another site sent is already stored: open it like an upload that just finished.
	const openStored = ( stored ) => {
		setPkg( stored );
		setOpen( true );

		if ( 'full-site' !== stored.kind ) {
			dryRun.mutate( {
				packageId: stored.package_id,
				conflict: strategy,
			} );
		}
	};

	const pick = ( value ) => {
		setConflict( value );
		dryRun.mutate( {
			packageId: pkg.package_id,
			conflict: value,
			skip_missing: !! skipped.length,
		} );
	};

	const skip = ( types ) => {
		setSkipped( types );
		dryRun.mutate( {
			packageId: pkg.package_id,
			conflict: strategy,
			skip_missing: true,
		} );
	};

	const body = (
		<Body>
			{ pkg ? (
				<Notice tone="info" icon="archive">
					<p>
						<strong>{ pkg.filename }</strong> —{ ' ' }
						{ formatBytes( pkg.size ) }
					</p>
					{ dryRun.isPending && (
						<p role="status">
							{ __(
								'Checking it against this site…',
								'transtrix'
							) }
						</p>
					) }
				</Notice>
			) : (
				<Notice tone="info" icon="search">
					<p role="status">
						<strong>
							{ total
								? sprintf(
										/* translators: %d: percent uploaded. */
										__(
											'Uploading your package… %d%%',
											'transtrix'
										),
										Math.floor(
											( upload.sent / total ) * 100
										)
								  )
								: __( 'Uploading your package…', 'transtrix' ) }
						</strong>
					</p>
					<p>
						{ total
							? sprintf(
									/* translators: 1: bytes sent, 2: file size. */
									__(
										'%1$s of %2$s sent. Keep this tab open. Nothing on this site is changed yet.',
										'transtrix'
									),
									formatBytes( upload.sent ),
									formatBytes( total )
							  )
							: __(
									'Nothing on this site is changed yet.',
									'transtrix'
							  ) }
					</p>
					<UploadBar
						value={ upload.sent }
						max={ total || 1 }
						aria-label={ __( 'Upload progress', 'transtrix' ) }
					/>
				</Notice>
			) }

			<h3>{ __( 'If an item is already on this site', 'transtrix' ) }</h3>
			{ ! pkg ? (
				<OptionList aria-busy="true" aria-live="polite">
					{ STRATEGIES.map( ( option ) => (
						<OptionSkeleton key={ option.value }>
							<Skeleton width="17px" height="17px" />
							<span>
								<Skeleton width="45%" height="12px" />
								<Skeleton width="75%" height="10px" />
							</span>
						</OptionSkeleton>
					) ) }
				</OptionList>
			) : (
				<OptionList>
					{ STRATEGIES.map( ( option ) => (
						<OptionRow
							key={ option.value }
							title={ option.title }
							description={ option.description }
							type="radio"
							name="transtrix-conflict"
							checked={ strategy === option.value }
							onChange={ () => pick( option.value ) }
						/>
					) ) }
				</OptionList>
			) }

			<h3>{ __( 'What this import will do', 'transtrix' ) }</h3>
			{ dryRun.isError && (
				<Notice tone="danger">
					<p>{ dryRun.error?.message }</p>
				</Notice>
			) }
			{ preview && ! dryRun.isPending ? (
				<DryRunSummary preview={ preview } skipped={ skipped } />
			) : (
				! dryRun.isError && (
					<PanelSkeleton tiles={ 4 } lines={ 0 } panels={ 0 } />
				)
			) }
		</Body>
	);

	const fullSite = 'full-site' === pkg?.kind;
	let fail = {
		title: __( 'The import stopped', 'transtrix' ),
		lead: __(
			'It did not finish. History shows what was added, and you can undo it from there.',
			'transtrix'
		),
	};

	if ( upload.isError ) {
		fail = {
			title: __( 'This package could not be read', 'transtrix' ),
			lead: __(
				'Nothing on this site has changed. Check that the file is a .zip built by Transtrix.',
				'transtrix'
			),
		};
	}

	if ( upload.isError && 413 === upload.error?.status ) {
		fail = {
			title: __( 'This file is too large for this server', 'transtrix' ),
			lead: __(
				'Nothing on this site has changed. The server, or a service in front of it, refused even a small piece of the file. Ask your host to raise the upload limit, then try again.',
				'transtrix'
			),
		};
	}

	return (
		<Split style={ ! result ? { alignItems: 'stretch' } : undefined }>
			<div
				style={
					! result
						? { display: 'flex', flexDirection: 'column' }
						: undefined
				}
			>
				{ ! result && (
					<Section
						style={ {
							display: 'flex',
							minHeight: 300,
							marginBottom: 0,
						} }
					>
						<Dropzone
							onFile={ onFile }
							busy={ upload.isPending }
							hint={ __(
								'A .zip built by Transtrix. Uploading changes nothing on this site.',
								'transtrix'
							) }
						/>
					</Section>
				) }
				{ ! result && ! open && <ReceiveRow onOpen={ openStored } /> }

				{ result && (
					<Section
						title={ __( 'Report', 'transtrix' ) }
						sub={ __(
							'What actually happened, including what did not work.',
							'transtrix'
						) }
						actions={
							<StatusPill
								status={
									rollback.isSuccess
										? 'rolled-back'
										: result.status
								}
							/>
						}
					>
						<ReportSummary
							counts={ result.counts }
							failures={ result.failures }
							warnings={ result.warnings }
						/>

						<ButtonRow style={ { marginTop: 24 } }>
							<Button onClick={ reset }>
								<Icon name="upload" />
								{ __( 'Import another package', 'transtrix' ) }
							</Button>
							{ ! rollback.isSuccess && (
								<Button
									variant="danger"
									onClick={ () =>
										setConfirming( 'rollback' )
									}
									disabled={ rollback.isPending }
								>
									<Icon name="undo" />
									{ __( 'Undo this import', 'transtrix' ) }
								</Button>
							) }
						</ButtonRow>
					</Section>
				) }
			</div>

			<Aside>
				<SiteCard />
				{ ! pkg && (
					<Card>
						<h3>{ __( 'How an import runs', 'transtrix' ) }</h3>
						<Steps>
							<li>
								<span className="num">1</span>
								<span>
									<strong>
										{ __( 'Read', 'transtrix' ) }
									</strong>
									{ __(
										'. The package is checked against this site’s plugins and versions.',
										'transtrix'
									) }
								</span>
							</li>
							<li>
								<span className="num">2</span>
								<span>
									<strong>
										{ __( 'Preview', 'transtrix' ) }
									</strong>
									{ __(
										'. What will be created, updated and left alone, before anything happens.',
										'transtrix'
									) }
								</span>
							</li>
							<li>
								<span className="num">3</span>
								<span>
									<strong>
										{ __( 'Write', 'transtrix' ) }
									</strong>
									{ __(
										'. Content is added, then links between items are updated to match this site.',
										'transtrix'
									) }
								</span>
							</li>
							<li>
								<span className="num">4</span>
								<span>
									<strong>
										{ __( 'Report', 'transtrix' ) }
									</strong>
									{ __(
										'. Including whatever failed, by name and reason.',
										'transtrix'
									) }
								</span>
							</li>
						</Steps>
					</Card>
				) }
				{ !! Object.keys( preview?.matched_by || {} ).length && (
					<Card>
						<h3>
							{ __(
								'How existing items were found',
								'transtrix'
							) }
						</h3>
						<DefinitionList
							items={ Object.entries(
								preview.matched_by || {}
							).map( ( [ key, value ] ) => [
								humanizeMatchKey( key ),
								String( value ),
							] ) }
						/>
						<p style={ { margin: '12px 0 0', fontSize: '12.5px' } }>
							{ __(
								'Matching by title is the least reliable, so it is only ever used as a last resort.',
								'transtrix'
							) }
						</p>
					</Card>
				) }
				<Card>
					<h3>{ __( 'Safe to try', 'transtrix' ) }</h3>
					<ul data-ticks>
						<li>
							{ __(
								'You can undo this import from History at any time.',
								'transtrix'
							) }
						</li>
						<li>
							{ __(
								'Nothing already on this site is deleted.',
								'transtrix'
							) }
						</li>
					</ul>
				</Card>
			</Aside>

			{ open && fullSite && (
				<RestorePanel pkg={ pkg } onBack={ reset } settled />
			) }

			{ open && ! fullSite && (
				<JobModal
					state={
						( upload.isError && 'error' ) ||
						( run.isIdle && 'confirm' ) ||
						( run.isPending && 'running' ) ||
						( run.isError && 'error' ) ||
						'done'
					}
					body={ body }
					cancelLabel={ __( 'Back', 'transtrix' ) }
					locked={ upload.isPending }
					confirmDisabled={
						! preview ||
						dryRun.isPending ||
						( !! preview.blockers?.length && ! canSkip )
					}
					direction="import"
					sceneLabel={ __( 'Your site', 'transtrix' ) }
					text={ {
						confirmTitle: __( 'Get ready to import', 'transtrix' ),
						confirmLead: __(
							'Choose what happens to items already on this site, then check what will change. Nothing changes until you run the import.',
							'transtrix'
						),
						confirmLabel: canSkip
							? __( 'Continue without them', 'transtrix' )
							: __( 'Run import', 'transtrix' ),
						runTitle: __( 'Importing your package', 'transtrix' ),
						runLead: __(
							'Each item is added to this site. Keep this tab open.',
							'transtrix'
						),
						doneTitle: result?.counts?.failed
							? __(
									'Import finished, with some problems',
									'transtrix'
							  )
							: __( 'Import complete', 'transtrix' ),
						doneLead:
							( result?.counts?.failed &&
								sprintf(
									/* translators: %d: items that failed. */
									__(
										'%d items could not be added. The report lists each one and why.',
										'transtrix'
									),
									result.counts.failed
								) ) ||
							( result?.warnings?.length &&
								__(
									'Your content was added, with some warnings. The report lists each one.',
									'transtrix'
								) ) ||
							__(
								'Everything was added. You can start making it your own.',
								'transtrix'
							),
						failTitle: fail.title,
						failLead: fail.lead,
					} }
					rows={ [
						{
							key: 'create',
							label: __( 'New items', 'transtrix' ),
							tag: preview?.counts?.create ?? 0,
						},
						{
							key: 'update',
							label: __( 'Items replaced', 'transtrix' ),
							tag: preview?.counts?.update ?? 0,
							warn: !! preview?.counts?.update,
						},
						{
							key: 'skip',
							label: __( 'Items left as they are', 'transtrix' ),
							tag: preview?.counts?.skip ?? 0,
						},
						{
							key: 'media',
							label: __( 'Images and files', 'transtrix' ),
							tag: preview?.counts?.media ?? 0,
						},
					] }
					progress={ importProgress( phase, run.isSuccess ) }
					result={
						result && (
							<>
								<JobStats
									items={ [
										[
											__( 'Added', 'transtrix' ),
											result.counts?.created,
										],
										[
											__( 'Updated', 'transtrix' ),
											result.counts?.updated,
										],
										[
											__( 'Left as is', 'transtrix' ),
											result.counts?.skipped,
										],
										[
											__( 'Failed', 'transtrix' ),
											result.counts?.failed,
											result.counts?.failed ? 'bad' : '',
										],
									] }
								/>
								<JobNote>
									{ __(
										'Demo images may only be licensed for personal use. Replace them with your own before your site goes live.',
										'transtrix'
									) }
								</JobNote>
							</>
						)
					}
					actions={
						<>
							<Button onClick={ () => setOpen( false ) }>
								{ __( 'See full report', 'transtrix' ) }
							</Button>
							{ config_.homeUrl && (
								<Button
									as="a"
									data-primary
									variant="primary"
									href={ config_.homeUrl }
									target="_blank"
									rel="noreferrer"
								>
									{ __( 'View site', 'transtrix' ) }
									<Icon name="arrow-right" />
								</Button>
							) }
						</>
					}
					footer={
						<>
							{ __( 'Changed your mind?', 'transtrix' ) }{ ' ' }
							<UndoLink
								type="button"
								onClick={ () => {
									setOpen( false );
									setConfirming( 'rollback' );
								} }
							>
								{ __( 'Undo this import', 'transtrix' ) }
							</UndoLink>
						</>
					}
					error={ upload.error || run.error }
					onConfirm={
						canSkip ? () => skip( preview.skippable ) : startRun
					}
					onClose={ run.isSuccess ? () => setOpen( false ) : reset }
					onRetry={ upload.isError ? undefined : startRun }
				/>
			) }

			{ 'rollback' === confirming && (
				<Modal
					title={ __( 'Undo this import?', 'transtrix' ) }
					confirmLabel={ __( 'Undo import', 'transtrix' ) }
					tone="danger"
					busy={ rollback.isPending }
					onClose={ () => setConfirming( null ) }
					onConfirm={ () =>
						rollback.mutate(
							{ packageId: pkg.package_id, jobId: result.id },
							{ onSettled: () => setConfirming( null ) }
						)
					}
				>
					{ __(
						'Everything this import created is deleted and everything it changed is restored. Anything you have edited since will be lost. This cannot be undone.',
						'transtrix'
					) }
				</Modal>
			) }
		</Split>
	);
};

/*
 * A plain <ul> with "1 — Read. …" as one string wraps its second line flush
 * with the number, not with "Read." — there is no column to wrap back into.
 * A number/text grid gives it one, and a filled badge instead of a hyphen
 * reads as a sequence, not a wall of text.
 */
const UndoLink = styled.button`
	padding: 0;
	border: 0;
	background: none;
	color: ${ theme.colors.accent };
	text-decoration: underline;
	font: inherit;
	cursor: pointer;
`;

// Same padding and height as an OptionRow, so nothing moves when they land.
const UploadBar = styled.progress`
	display: block;
	width: 100%;
	height: 4px;
	margin-top: 10px;
	border: 0;
	border-radius: 2px;
	overflow: hidden;
	background: ${ theme.colors.border };
	appearance: none;

	&::-webkit-progress-bar {
		background: ${ theme.colors.border };
	}

	&::-webkit-progress-value {
		background: ${ theme.colors.accent };
		transition: width 0.2s ease;
	}

	&::-moz-progress-bar {
		background: ${ theme.colors.accent };
	}
`;

const OptionSkeleton = styled.div`
	display: flex;
	gap: ${ theme.space.s3 };
	padding: ${ theme.space.s3 } ${ theme.space.s4 };
	min-height: 68px;
	border-bottom: 1px solid ${ theme.colors.border };

	&:last-child {
		border-bottom: 0;
	}

	> span:first-of-type {
		border-radius: 50%;
		flex: none;
	}

	> span:last-child {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
`;

const Steps = styled.ol`
	margin: 0;
	padding: 0;
	list-style: none;
	display: flex;
	flex-direction: column;
	gap: ${ theme.space.s4 };

	li {
		display: grid;
		grid-template-columns: 24px minmax( 0, 1fr );
		gap: ${ theme.space.s3 };
		align-items: start;
	}

	.num {
		display: grid;
		place-items: center;
		width: 24px;
		height: 24px;
		border-radius: ${ theme.radiusPill };
		background: ${ theme.colors.accentWash };
		color: ${ theme.colors.accent };
		font-size: 12px;
		font-weight: 700;
		font-family: ${ theme.font.mono };
	}

	strong {
		color: ${ theme.colors.primary };
	}
`;

export default ImportPage;
