import { useEffect, useState } from '@wordpress/element';
import styled from '@emotion/styled';
import theme from '../../styles/theme';
import Button from '../../components/Button';
import Card from '../../components/Card';
import DefinitionList from '../../components/DefinitionList';
import LayerRow from './LayerRow';
import JobModal from '../jobs/JobModal';
import Notice from '../../components/Notice';
import { PanelSkeleton } from '../../components/Skeleton';
import { usePreflight } from '../../hooks/usePreflight';
import { useStartRestore } from '../../hooks/useFullExport';
import { useSteppedJob } from '../../hooks/useSteppedJob';
import { __, sprintf } from '@wordpress/i18n';
import { formatBytes, sectionLabel } from '../../helpers';
import { restoreProgress } from '../../helpers/jobProgress';
import { config_ } from '../../api/client';

/**
 * Restoring a whole-site archive, start to finish inside one modal.
 *
 * There is no dry run here, because there are no items to preview — so the
 * preflight takes its place on the first step: what this site says about the
 * archive and which parts to restore, with a blocker disabling the run.
 *
 * @param {Object}   props
 * @param {Object}   props.pkg     Uploaded package.
 * @param {Function} props.onBack  Leave the modal (back to the drop zone).
 * @param {boolean}  props.settled Swapped in for a modal already on screen.
 */
const RestorePanel = ( { pkg, onBack, settled } ) => {
	const preflight = usePreflight();
	const start = useStartRestore();
	const { run, progress } = useSteppedJob();

	const [ picked, setPicked ] = useState( [] );
	const [ modal, setModal ] = useState( 'confirm' );
	const [ finished, setFinished ] = useState( null );
	const [ failure, setFailure ] = useState( null );

	useEffect( () => {
		preflight.mutate( pkg.package_id, {
			onSuccess: ( data ) => setPicked( data.layers || [] ),
		} );
		// eslint-disable-next-line react-hooks/exhaustive-deps -- one preflight per package.
	}, [ pkg.package_id ] );

	const report = preflight.data;

	// Only what the user must act on, blockers first. The prefix rename is
	// handled automatically and already shown in the details table.
	const findings = ( report?.findings || [] )
		.filter( ( one ) => 'prefix' !== one.code )
		.sort(
			( a, b ) => ( 'blocker' === b.level ) - ( 'blocker' === a.level )
		);
	const blocker = findings.find( ( one ) => 'blocker' === one.level );

	let confirmNote = __(
		'Once replacing starts, it can’t be stopped. Stopping halfway would leave your site broken.',
		'transtrix'
	);
	if ( blocker ) {
		confirmNote = blocker.message;
	} else if ( report && ! picked.length ) {
		confirmNote = __( 'Choose at least one part to restore.', 'transtrix' );
	}

	const toggle = ( id ) =>
		setPicked( ( current ) =>
			current.includes( id )
				? current.filter( ( one ) => one !== id )
				: [ ...current, id ]
		);

	const restore = async () => {
		setModal( 'running' );
		setFailure( null );

		try {
			const job = await start.mutateAsync( {
				packageId: pkg.package_id,
				layers: picked,
			} );

			setFinished( await run( job.id ) );
			setModal( 'done' );
		} catch ( error ) {
			setFailure( error );
			setModal( 'error' );
		}
	};

	const body = (
		<Body>
			<Notice tone="info" icon="archive">
				<p>
					<strong>{ pkg.filename }</strong> —{ ' ' }
					{ formatBytes( pkg.size ) }
				</p>
			</Notice>

			{ preflight.isPending && <PanelSkeleton lines={ 4 } /> }

			{ preflight.isError && (
				<Notice tone="danger">
					<p>{ preflight.error?.message }</p>
				</Notice>
			) }

			{ report && (
				<>
					{ findings.map( ( finding ) => (
						<Notice
							key={ finding.code }
							tone={
								'blocker' === finding.level ? 'danger' : 'warn'
							}
						>
							<p>{ finding.message }</p>
						</Notice>
					) ) }

					<Card>
						<DefinitionList
							items={ [
								[
									__( 'From', 'transtrix' ),
									report.source?.home_url || '—',
								],
								[
									__( 'WordPress', 'transtrix' ),
									report.source?.wp || '—',
								],
								[
									__( 'PHP', 'transtrix' ),
									report.source?.php || '—',
								],
								[
									__( 'Table prefix', 'transtrix' ),
									report.source?.prefix || '—',
								],
							] }
						/>
					</Card>

					<h3>{ __( 'What to restore', 'transtrix' ) }</h3>
					<Card>
						{ ( report.layers || [] ).map( ( layer ) => (
							<LayerRow
								key={ layer }
								title={ sectionLabel( layer ) }
								description={ __(
									'Replaces what is on this site.',
									'transtrix'
								) }
								checked={ picked.includes( layer ) }
								onChange={ () => toggle( layer ) }
							/>
						) ) }
					</Card>

					{ !! report.snapshot?.note && (
						<Notice tone="quiet">
							<p>{ report.snapshot.note }</p>
						</Notice>
					) }
				</>
			) }
		</Body>
	);

	return (
		<JobModal
			state={ modal }
			settled={ settled }
			body={ body }
			cancelLabel={ __( 'Back', 'transtrix' ) }
			confirmDisabled={ ! report || report.blocked || ! picked.length }
			direction="import"
			logo="wordpress"
			tone="danger"
			sceneLabel={ __( 'Your site', 'transtrix' ) }
			text={ {
				confirmTitle: __( 'Replace this site?', 'transtrix' ),
				confirmLead: __(
					'The parts below are replaced with the contents of the package. This can’t be undone. To go back, restore a different package.',
					'transtrix'
				),
				confirmLabel: __( 'Replace this site', 'transtrix' ),
				runTitle: __( 'Restoring your site', 'transtrix' ),
				runLead: __(
					'Preparing files. Nothing on your site has been replaced yet. Keep this tab open.',
					'transtrix'
				),
				doneTitle: __( 'Site restored', 'transtrix' ),
				doneLead: sprintf(
					// translators: %d: number of items restored.
					__(
						'%d items restored. The previous files were moved aside rather than deleted — check the site before removing them.',
						'transtrix'
					),
					finished?.done || 0
				),
				failTitle: __( 'The restore stopped', 'transtrix' ),
				failLead: __(
					'It did not finish. History shows where it stopped. Start the restore again to try once more.',
					'transtrix'
				),
			} }
			rows={ picked.map( ( layer ) => ( {
				key: layer,
				label: sectionLabel( layer ),
				tag: '',
				warn: true,
			} ) ) }
			confirmNote={ confirmNote }
			progress={ restoreProgress(
				progress,
				picked.includes( 'database' )
			) }
			actions={
				<>
					<Button onClick={ onBack }>
						{ __( 'Close', 'transtrix' ) }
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
						</Button>
					) }
				</>
			}
			error={ failure }
			onConfirm={ restore }
			onRetry={ restore }
			onClose={ onBack }
		/>
	);
};

// Left-aligned content between the centred title and the buttons.
export const Body = styled.div`
	display: flex;
	flex-direction: column;
	gap: ${ theme.space.s3 };
	text-align: left;

	/* Doubled to outrank each child's own margin; the gap spaces them. */
	&& > * {
		margin: 0;
	}
`;

export default RestorePanel;
