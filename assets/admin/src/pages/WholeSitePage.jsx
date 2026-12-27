import { useMemo, useState } from '@wordpress/element';
import styled from '@emotion/styled';
import theme from '../styles/theme';
import { Aside, Button, Card, Icon, Section, Split } from '../components';
import { ModeBar } from '../features/export';
import { JobFile, JobModal } from '../features/jobs';
import { SendModal } from '../features/send';
import { LayerRow } from '../features/whole-site';
import { useEstimate } from '../hooks/useEstimate';
import { useStartFullExport } from '../hooks/useFullExport';
import { useSteppedJob } from '../hooks/useSteppedJob';
import { useSettings } from '../hooks/useSettings';
import { downloadUrl } from '../api/packages';
import { __, sprintf } from '@wordpress/i18n';
import { formatBytes, SECTIONS } from '../helpers';
import { siteExportProgress } from '../helpers/jobProgress';

const WholeSitePage = () => {
	const estimate = useEstimate();
	const start = useStartFullExport();
	const { run, progress, running } = useSteppedJob();

	const [ picked, setPicked ] = useState(
		SECTIONS.map( ( section ) => section.id )
	);
	// null = closed; otherwise the modal's step.
	const [ modal, setModal ] = useState( null );
	const [ finished, setFinished ] = useState( null );
	const [ failure, setFailure ] = useState( null );
	const [ sending, setSending ] = useState( false );
	const { data: settings } = useSettings();
	// Settings decide which of the two buttons leads; both are always offered.
	const sendFirst = 'file' !== settings?.send_default;

	// Sizes exist only once someone has asked for them.
	const sizes = useMemo( () => {
		const found = {};

		( estimate.data?.layers || [] ).forEach( ( layer ) => {
			found[ layer.id ] = layer.bytes;
		} );

		return found;
	}, [ estimate.data ] );

	const measured = undefined !== sizes.database;

	// The estimate is the sum of what is ticked, never a number the server
	// decided. Two totals computed in two places eventually disagree.
	const estimated = picked.reduce(
		( total, id ) => total + ( sizes[ id ] || 0 ),
		0
	);

	const toggle = ( id ) =>
		setPicked( ( current ) =>
			current.includes( id )
				? current.filter( ( one ) => one !== id )
				: [ ...current, id ]
		);

	const build = async () => {
		setModal( 'running' );
		setFinished( null );
		setFailure( null );

		try {
			const job = await start.mutateAsync( {
				layers: picked,
			} );

			const result = await run( job.id );

			setFinished( { ...job, ...result } );
			setModal( 'done' );
		} catch ( error ) {
			setFailure( error );
			setModal( 'error' );
		}
	};

	const sections = SECTIONS.filter( ( section ) =>
		picked.includes( section.id )
	);

	// The same build the package button runs, handed to the send modal.
	const buildForSend = async () => {
		const job = await start.mutateAsync( { layers: picked } );

		await run( job.id );

		return job.package_id;
	};

	return (
		<>
			{ !! modal && (
				<JobModal
					state={ modal }
					direction="export"
					logo="wordpress"
					sceneLabel={ __( 'Your site', 'transtrix' ) }
					text={ {
						confirmTitle: __(
							'Get ready to export the whole site',
							'transtrix'
						),
						confirmLead: measured
							? sprintf(
									// translators: %s: estimated package size.
									__(
										'About %s goes into one package. Keep it as a backup of this site, or restore it on another one. Nothing on this site changes.',
										'transtrix'
									),
									formatBytes( estimated )
							  )
							: __(
									'Everything below goes into one package. Keep it as a backup of this site, or restore it on another one. Nothing on this site changes.',
									'transtrix'
							  ),
						confirmLabel: __( 'Build package', 'transtrix' ),
						runTitle: __( 'Packing the whole site', 'transtrix' ),
						runLead: __(
							'Each file is copied into the package. Keep this tab open.',
							'transtrix'
						),
						doneTitle: __( 'Package ready', 'transtrix' ),
						doneLead: __(
							'Your whole site is in one file. To roll this site back later, restore it from History. Or restore it on another site.',
							'transtrix'
						),
						failTitle: __( 'Build stopped', 'transtrix' ),
						failLead: __(
							'The package was not finished. Nothing on this site changed.',
							'transtrix'
						),
					} }
					rows={ sections.map( ( section ) => ( {
						key: section.id,
						label: section.label,
						tag:
							undefined === sizes[ section.id ]
								? ''
								: formatBytes( sizes[ section.id ] ),
					} ) ) }
					progress={ {
						...siteExportProgress( sections, progress ),
						lead: ! progress
							? __(
									'Finding every file to include. Large sites can take a minute. Keep this tab open.',
									'transtrix'
							  )
							: '',
					} }
					result={
						finished && (
							<JobFile
								name={ finished.package_name }
								meta={ [
									finished.counts?.bytes
										? formatBytes( finished.counts.bytes )
										: null,
									sprintf(
										// translators: %d: number of files in the package.
										__( '%d files', 'transtrix' ),
										finished.counts?.entries ?? 0
									),
								]
									.filter( Boolean )
									.join( ' · ' ) }
							/>
						)
					}
					actions={
						<>
							<Button onClick={ () => setModal( null ) }>
								{ __( 'Close', 'transtrix' ) }
							</Button>
							{ finished?.package_id && (
								<Button
									as="a"
									data-primary
									variant="primary"
									href={ downloadUrl( finished.package_id ) }
								>
									<Icon name="download" />
									{ __( 'Download package', 'transtrix' ) }
								</Button>
							) }
						</>
					}
					error={ failure }
					onConfirm={ build }
					onRetry={ build }
					onClose={ () => setModal( null ) }
				/>
			) }
			{ sending && (
				<SendModal
					kind="full-site"
					what={ __( 'the entire site', 'transtrix' ) }
					sendLabel={ __( 'Send entire site', 'transtrix' ) }
					logo="wordpress"
					rows={ sections.map( ( section ) => ( {
						key: section.id,
						label: section.label,
						tag:
							undefined === sizes[ section.id ]
								? ''
								: formatBytes( sizes[ section.id ] ),
					} ) ) }
					bytes={ measured ? estimated : 0 }
					build={ buildForSend }
					buildProgress={ siteExportProgress( sections, progress ) }
					arrivesAs={ __(
						// translators: %s: host name of the other site.
						'The entire site is on %s and nothing there has changed yet. Log in there, open Transtrix, then Import, and choose Replace this site.',
						'transtrix'
					) }
					onClose={ () => setSending( false ) }
				/>
			) }
			<ModeBar active="/whole-site" />

			<Split>
				<div>
					<Section
						title={ __( 'What goes in the package', 'transtrix' ) }
						sub={ __(
							'Uncheck anything you want to leave out.',
							'transtrix'
						) }
					>
						<Card>
							{ SECTIONS.map( ( section ) => (
								<LayerRow
									key={ section.id }
									title={ section.label }
									description={ section.description }
									size={
										undefined === sizes[ section.id ]
											? ''
											: formatBytes( sizes[ section.id ] )
									}
									checked={ picked.includes( section.id ) }
									onChange={ () => toggle( section.id ) }
									disabled={ running }
								/>
							) ) }
						</Card>
					</Section>

					<Section
						title={ __(
							'Moving to a different domain?',
							'transtrix'
						) }
						sub={ __(
							'Nothing to set here. When you restore this package on another site, Transtrix updates every link to that site’s address, including links saved inside theme and plugin settings.',
							'transtrix'
						) }
					/>
				</div>

				<Aside data-offset>
					{ !! finished?.package_id && 'done' !== modal && (
						<Ready>
							<h3>
								<Icon name="check" size={ 16 } />
								{ __( 'Your package is ready', 'transtrix' ) }
							</h3>
							<p>
								{ [
									finished.counts?.bytes
										? formatBytes( finished.counts.bytes )
										: null,
									sprintf(
										// translators: %d: number of files in the package.
										__( '%d files', 'transtrix' ),
										finished.counts?.entries ?? 0
									),
								]
									.filter( Boolean )
									.join( ' · ' ) }
							</p>
							<BuildButton
								as="a"
								variant="primary"
								size="lg"
								href={ downloadUrl( finished.package_id ) }
							>
								<Icon name="download" size={ 16 } />
								{ __( 'Download package', 'transtrix' ) }
							</BuildButton>
							<p className="hint">
								{ __(
									'It also stays in History, so you can download it later.',
									'transtrix'
								) }
							</p>
						</Ready>
					) }
					<SendCard>
						<h3>
							{ measured
								? __( 'Estimated size', 'transtrix' )
								: __( 'Send it', 'transtrix' ) }
						</h3>
						{ !! measured && (
							<Estimate>{ formatBytes( estimated ) }</Estimate>
						) }
						<p>
							{ __(
								'Straight to another site, or as one .zip you download. The exact size is reported when it is built.',
								'transtrix'
							) }
						</p>
						<BuildButton
							variant={ sendFirst ? 'primary' : 'secondary' }
							size="lg"
							style={ { order: sendFirst ? 0 : 1 } }
							disabled={
								! picked.length || running || start.isPending
							}
							onClick={ () => setSending( true ) }
						>
							<Icon name="transfer" size={ 16 } />
							{ __( 'Send to another site', 'transtrix' ) }
						</BuildButton>
						<BuildButton
							variant={ sendFirst ? 'secondary' : 'primary' }
							size="lg"
							disabled={
								! picked.length || running || start.isPending
							}
							onClick={ () => setModal( 'confirm' ) }
						>
							<Icon name="download" size={ 16 } />
							{ __( 'Build package', 'transtrix' ) }
						</BuildButton>
						<p style={ { order: 2 } }>
							{ __(
								'Nothing on this site is modified.',
								'transtrix'
							) }
						</p>
						<Remeasure
							type="button"
							style={ { order: 2 } }
							onClick={ () => estimate.mutate( true ) }
							disabled={ estimate.isPending || running }
						>
							{ estimate.isPending
								? __( 'Measuring…', 'transtrix' )
								: __( 'Estimate size first', 'transtrix' ) }
						</Remeasure>
					</SendCard>

					<Card>
						<h3>{ __( 'What this mode is for', 'transtrix' ) }</h3>
						<ul data-ticks>
							<li>
								{ __(
									'Moving or backing up an entire site in one file.',
									'transtrix'
								) }
							</li>
							<li>
								{ __(
									'There is no preview and no undo. Restoring replaces what is on the other site.',
									'transtrix'
								) }
							</li>
							<li>
								{ __(
									'To move only some content, use Selected content, which previews every change first.',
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

const Estimate = styled.p`
	margin: ${ theme.space.s1 } 0 0;
	font-size: 26px;
	font-weight: 700;
	color: ${ theme.colors.primary };
	font-family: ${ theme.font.mono };
`;

const Remeasure = styled.button`
	align-self: flex-start;
	margin-top: ${ theme.space.s2 };
	padding: 0;
	border: 0;
	background: none;
	color: ${ theme.colors.mutedFg };
	font: inherit;
	font-size: 12.5px;
	text-decoration: underline;
	cursor: pointer;

	&:disabled {
		cursor: default;
		opacity: 0.6;
	}
`;

const Ready = styled( Card )`
	border-color: ${ theme.status.ok.fg };
	background: ${ theme.status.ok.wash };

	h3 {
		display: flex;
		align-items: center;
		gap: 6px;
		color: ${ theme.status.ok.fg };
	}

	p {
		margin: ${ theme.space.s1 } 0 0;
		font-family: ${ theme.font.mono };
		font-size: 13px;
	}

	.hint {
		margin-top: ${ theme.space.s3 };
		font-family: ${ theme.font.sans };
		font-size: 12.5px;
		color: ${ theme.colors.mutedFg };
	}
`;

// A column, so the setting can swap which button comes first without
// re-ordering the markup a screen reader walks.
const SendCard = styled( Card )`
	display: flex;
	flex-direction: column;
	align-items: stretch;

	> p {
		margin: 0;
	}

	> p + button,
	> p:last-of-type {
		margin-top: ${ theme.space.s3 };
	}
`;

const BuildButton = styled( Button )`
	width: 100%;
	margin-top: ${ theme.space.s2 };
`;

export default WholeSitePage;
