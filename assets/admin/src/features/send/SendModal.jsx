import { useState } from '@wordpress/element';
import { useMutation } from '@tanstack/react-query';
import styled from '@emotion/styled';
import { __, sprintf } from '@wordpress/i18n';
import theme from '../../styles/theme';
import { Button, Field, Icon, Input, Notice } from '../../components';
import { JobFile, JobModal, JobNote } from '../jobs';
import Route from './Route';
import { config_ } from '../../api/client';
import { connectSite, startSend } from '../../api/transfer';
import { downloadUrl } from '../../api/packages';
import { useSteppedJob } from '../../hooks/useSteppedJob';
import { formatBytes } from '../../helpers';

const host = ( url ) =>
	( url || '' ).replace( /^https?:\/\//, '' ).replace( /\/.*$/, '' );

// The key names the site it came from, so that site can be shown before it answers.
const keyHost = ( key ) => {
	try {
		const packed = key.trim().replace( /^ttx-/, '' );
		const json = window.atob(
			packed.replace( /-/g, '+' ).replace( /_/g, '/' )
		);

		return host( JSON.parse( json ).u );
	} catch ( e ) {
		return '';
	}
};

/**
 * Sending to another site, start to finish, in the modal every job runs in.
 *
 * The steps before the send (paste a key, fix what is in the way, confirm) are
 * all JobModal's confirm step with a different body; from there it is a job
 * like any other. The page that opens this decides what is being sent and how
 * to build it.
 *
 * @param {Object}   props
 * @param {string}   props.kind          'module' or 'full-site'.
 * @param {string}   props.moduleId      Module being sent, when it is not an entire site.
 * @param {string}   props.what          What is being sent, as it reads mid-sentence.
 * @param {string}   props.sendLabel     Confirm button, e.g. "Send entire site".
 * @param {string}   props.logo          Source id for the modal's logo.
 * @param {Array}    props.rows          Confirm checklist: [ { key, label, tag } ].
 * @param {number}   props.bytes         Size, when already measured.
 * @param {Function} props.build         Builds the package; resolves to its id.
 * @param {Object}   props.buildProgress Progress of that build, in JobModal's shape.
 * @param {string}   props.arrivesAs     What the other site's admin does next when that site holds
 *                                       arrivals for review; %s is that site's host.
 * @param {Function} props.onClose
 */
const SendModal = ( {
	kind,
	moduleId = '',
	what,
	sendLabel,
	logo,
	rows,
	bytes = 0,
	build,
	buildProgress,
	arrivesAs,
	onClose,
} ) => {
	const [ step, setStep ] = useState( 'key' );
	const [ key, setKey ] = useState( '' );
	const [ login, setLogin ] = useState( { username: '', password: '' } );
	const [ packageId, setPackageId ] = useState( '' );
	const [ sendJob, setSendJob ] = useState( null );
	const [ failure, setFailure ] = useState( null );
	const send = useSteppedJob();

	const connect = useMutation( {
		mutationFn: connectSite,
		onSuccess: () => setStep( 'confirm' ),
		onError: ( error ) => {
			if ( 'basic_auth' === error.payload?.data?.fix ) {
				setStep( 'fix' );
			}
		},
	} );

	const remote = connect.data?.remote;
	const findings = connect.data?.findings || [];
	const blocked = !! connect.data?.blocked;
	const thisSite = host( config_.homeUrl );
	const there = remote?.host || keyHost( key );
	const fullSite = 'full-site' === kind;
	// Whether the other site imports what arrives by itself; otherwise it waits there for review.
	const auto = !! remote?.auto;

	const doConnect = () =>
		connect.mutate( {
			key: key.trim(),
			kind,
			bytes,
			module: moduleId,
			...login,
		} );

	const pickAnother = () => {
		connect.reset();
		setLogin( { username: '', password: '' } );
		setStep( 'key' );
	};

	// Build once, then send; a resume after a dropped connection skips both
	// the build and the start, and only asks the job to carry on.
	const run = async () => {
		setFailure( null );
		setStep( 'running' );

		try {
			let id = packageId;

			if ( ! id ) {
				id = await build();
				setPackageId( id );
			}

			let job = sendJob;

			if ( ! job ) {
				job = await startSend( {
					package_id: id,
					connection_id: connect.data.connection_id,
				} );
				setSendJob( job );
			}

			await send.run( job.id );
			setStep( 'done' );
		} catch ( error ) {
			setFailure( error );
			setStep( 'error' );
		}
	};

	const sending = !! sendJob && 'running' === step;
	const sent = send.progress?.detail?.sent || 0;
	const total = send.progress?.detail?.total || sendJob?.total || 0;
	const built = buildProgress || { steps: [], pct: 0 };
	const detail = send.progress?.detail || {};
	const applying = sending && 'apply' === detail.phase;
	const theirs = detail.remote || {};
	// Delivered, but the other site did not import it; the reason it gave.
	const held = detail.held || '';
	const imported = 'apply' === detail.phase && ! held;
	const importLabel = sprintf(
		/* translators: %s: host name of the other site. */
		fullSite
			? __( 'Replacing %s', 'transtrix' )
			: __( 'Importing on %s', 'transtrix' ),
		there
	);
	// Build, send and (when the other site imports by itself) import share the bar equally.
	const parts = auto ? 3 : 2;
	const share = 100 / parts;
	const fraction = ( done, of ) => ( of ? Math.min( 1, done / of ) : 0 );

	const progress = {
		...built,
		lead: sending ? '' : built.lead,
		scanning: sending ? false : built.scanning,
		current:
			( applying && importLabel ) ||
			( sending &&
				sprintf(
					/* translators: %s: host name of the other site. */
					__( 'Sending to %s', 'transtrix' ),
					there
				) ) ||
			built.current,
		pct: Math.round(
			( applying &&
				share * 2 + fraction( theirs.done, theirs.total ) * share ) ||
				( sending && share + fraction( sent, total ) * share ) ||
				( ( built.pct || 0 ) / 100 ) * share
		),
		steps: [
			...( built.steps || [] ).map( ( row ) =>
				sending ? { ...row, status: 'done' } : row
			),
			{
				key: '_send',
				label: sprintf(
					/* translators: %s: host name of the other site. */
					__( 'Sending to %s', 'transtrix' ),
					there
				),
				tag:
					sending && total
						? `${ formatBytes( sent ) } / ${ formatBytes( total ) }`
						: '',
				status:
					( applying && 'done' ) || ( sending && 'run' ) || 'wait',
			},
			...( auto
				? [
						{
							key: '_apply',
							label: importLabel,
							tag:
								applying && theirs.total
									? `${ theirs.done }/${ theirs.total }`
									: '',
							status: applying ? 'run' : 'wait',
						},
				  ]
				: [] ),
		],
	};

	const stalled = !! failure?.stalled;

	const text =
		{
			key: {
				confirmTitle: sprintf(
					/* translators: %s: what is being sent, e.g. "the entire site". */
					__( 'Send %s to another site', 'transtrix' ),
					what
				),
				confirmLead: __(
					'Paste a connection key from the site you are sending to. The two sites connect directly.',
					'transtrix'
				),
				confirmLabel: connect.isPending
					? __( 'Connecting…', 'transtrix' )
					: __( 'Connect', 'transtrix' ),
			},
			fix: {
				confirmTitle: __( 'One thing to fix first', 'transtrix' ),
				confirmLead: connect.error?.message,
				confirmLabel: connect.isPending
					? __( 'Checking…', 'transtrix' )
					: __( 'Check again', 'transtrix' ),
			},
			confirm: {
				confirmTitle: blocked
					? __( 'This can’t be sent yet', 'transtrix' )
					: sprintf(
							/* translators: %s: what is being sent. */
							__( 'Get ready to send %s', 'transtrix' ),
							what
					  ),
				confirmLead: blocked
					? __(
							'Fix what is listed below, then connect again.',
							'transtrix'
					  )
					: sprintf(
							( auto &&
								fullSite &&
								/* translators: %s: host name of the other site. */
								__(
									'Everything on %s is replaced with this site: its database, media uploads, themes and plugins. Nothing on this site changes.',
									'transtrix'
								) ) ||
								( auto &&
									/* translators: %s: host name of the other site. */
									__(
										'It goes straight to %s and is imported there as soon as it arrives. Nothing on this site changes.',
										'transtrix'
									) ) ||
								/* translators: %s: host name of the other site. */
								__(
									'It goes straight to %s. Nothing on this site changes.',
									'transtrix'
								),
							there
					  ),
				confirmLabel:
					auto && fullSite
						? sprintf(
								/* translators: %s: host name of the other site. */
								__( 'Replace %s', 'transtrix' ),
								there
						  )
						: sendLabel,
			},
		}[ step ] || {};

	const routeProps = {
		from: thisSite,
		fromLabel: __( 'This site', 'transtrix' ),
		to: 'key' === step ? '' : there,
		toLabel: __( 'To', 'transtrix' ),
		empty: __( 'No site yet', 'transtrix' ),
	};

	const before = {
		key: (
			<>
				<Route
					{ ...routeProps }
					loading={ connect.isPending }
					tone={ connect.isPending ? 'update' : 'skip' }
					icon={ connect.isPending ? 'clock' : 'minus-circle' }
					label={
						connect.isPending
							? __( 'Connecting…', 'transtrix' )
							: __( 'Not connected', 'transtrix' )
					}
				/>
				<Field
					label={ __( 'Connection key', 'transtrix' ) }
					htmlFor="transtrix-send-key"
					hint={ __(
						'Get a key on the other site: open Transtrix, then Import, then Receive from another site.',
						'transtrix'
					) }
				>
					<KeyInput
						id="transtrix-send-key"
						data-primary
						type="text"
						autoComplete="off"
						spellCheck="false"
						placeholder={ __(
							'Paste the key from the other site',
							'transtrix'
						) }
						value={ key }
						disabled={ connect.isPending }
						aria-invalid={ connect.isError || undefined }
						aria-describedby="transtrix-send-key-error"
						onChange={ ( event ) => setKey( event.target.value ) }
						onKeyDown={ ( event ) =>
							'Enter' === event.key && key.trim() && doConnect()
						}
					/>
					{ connect.isError && (
						<FieldError id="transtrix-send-key-error" role="alert">
							{ connect.error.message }
						</FieldError>
					) }
				</Field>
			</>
		),
		fix: (
			<>
				<Route
					{ ...routeProps }
					tone="danger"
					icon="warning"
					label={ __( 'Blocked', 'transtrix' ) }
				/>
				<FixRow>
					<Field
						label={ __( 'Username', 'transtrix' ) }
						htmlFor="transtrix-send-user"
					>
						<Input
							id="transtrix-send-user"
							data-primary
							type="text"
							autoComplete="off"
							value={ login.username }
							onChange={ ( event ) =>
								setLogin( {
									...login,
									username: event.target.value,
								} )
							}
						/>
					</Field>
					<Field
						label={ __( 'Password', 'transtrix' ) }
						htmlFor="transtrix-send-pass"
					>
						<Input
							id="transtrix-send-pass"
							type="password"
							autoComplete="off"
							value={ login.password }
							onChange={ ( event ) =>
								setLogin( {
									...login,
									password: event.target.value,
								} )
							}
						/>
					</Field>
				</FixRow>
			</>
		),
		confirm: (
			<>
				<Route
					{ ...routeProps }
					tone={ blocked ? 'danger' : 'new' }
					icon={ blocked ? 'warning' : 'link' }
					label={
						blocked
							? __( 'Blocked', 'transtrix' )
							: __( 'Connected', 'transtrix' )
					}
				/>
				{ findings.map( ( finding ) => (
					<Notice
						key={ finding.code }
						tone={ 'blocker' === finding.level ? 'danger' : 'warn' }
					>
						<p>{ finding.message }</p>
					</Notice>
				) ) }
			</>
		),
	}[ step ];

	const onConfirm = {
		key: doConnect,
		fix: doConnect,
		confirm: blocked ? pickAnother : run,
	}[ step ];

	return (
		<JobModal
			state={
				( [ 'key', 'fix', 'confirm' ].includes( step ) && 'confirm' ) ||
				step
			}
			direction="export"
			logo={ logo }
			sceneLabel={ thisSite }
			target={ there }
			text={ {
				...text,
				confirmLabel:
					'confirm' === step && blocked
						? __( 'Use a different site', 'transtrix' )
						: text.confirmLabel,
				runTitle: sprintf(
					/* translators: %s: what is being sent. */
					__( 'Sending %s', 'transtrix' ),
					what
				),
				runLead: sprintf(
					auto
						? /* translators: %s: host name of the other site. */
						  __(
								'It is packed here, sent straight to %s, and imported there. Keep this tab open.',
								'transtrix'
						  )
						: /* translators: %s: host name of the other site. */
						  __(
								'It is packed here, then sent straight to %s. Keep this tab open.',
								'transtrix'
						  ),
					there
				),
				doneTitle: sprintf(
					( held &&
						/* translators: %s: host name of the other site. */
						__( 'Delivered to %s, not imported', 'transtrix' ) ) ||
						( imported &&
							fullSite &&
							/* translators: %s: host name of the other site. */
							__( '%s now matches this site', 'transtrix' ) ) ||
						( imported &&
							/* translators: %s: host name of the other site. */
							__( 'Imported on %s', 'transtrix' ) ) ||
						/* translators: %s: host name of the other site. */
						__( 'Delivered to %s', 'transtrix' ),
					there
				),
				doneLead:
					( held &&
						sprintf(
							/* translators: 1: why it was not imported, 2: host name of the other site. */
							__(
								'%1$s It is stored on %2$s: fix that there, then import it from Transtrix, Import.',
								'transtrix'
							),
							held,
							there
						) ) ||
					( imported &&
						fullSite &&
						sprintf(
							/* translators: %s: host name of the other site. */
							__(
								'Log in to %s with a username and password from this site. What was there before was moved aside, not deleted.',
								'transtrix'
							),
							there
						) ) ||
					( imported &&
						sprintf(
							/* translators: %s: host name of the other site. */
							theirs.warnings?.length
								? /* translators: %s: host name of the other site. */
								  __(
										'Sent and imported, with what was left out listed below. The report, and Undo, are in History on %s.',
										'transtrix'
								  )
								: /* translators: %s: host name of the other site. */
								  __(
										'Everything was sent and imported. The report, and Undo, are in History on %s.',
										'transtrix'
								  ),
							there
						) ) ||
					sprintf( arrivesAs, there ),
				failTitle: stalled
					? __( 'Sending stopped', 'transtrix' )
					: __( 'Could not send', 'transtrix' ),
				failLead:
					( stalled &&
						'apply' === detail.phase &&
						sprintf(
							/* translators: %s: host name of the other site. */
							__(
								'The import on %s is paused where it was. Resume to carry on.',
								'transtrix'
							),
							there
						) ) ||
					( stalled &&
						sprintf(
							/* translators: %s: host name of the other site. */
							__(
								'Nothing on %s has changed. What was already sent is kept there for a day, so you can carry on from the same place.',
								'transtrix'
							),
							there
						) ) ||
					( 'apply' === detail.phase &&
						fullSite &&
						sprintf(
							/* translators: %s: host name of the other site. */
							__(
								'Replacing %s stopped before anything was swapped in, so that site was not changed. Open Transtrix, History there for the reason.',
								'transtrix'
							),
							there
						) ) ||
					( 'apply' === detail.phase &&
						sprintf(
							/* translators: %s: host name of the other site. */
							__(
								'The import on %s stopped part way. Open Transtrix, History there to see what was added and to undo it.',
								'transtrix'
							),
							there
						) ) ||
					__( 'Nothing on either site has changed.', 'transtrix' ),
			} }
			rows={ 'confirm' === step && ! blocked ? rows : [] }
			before={ before }
			tone={
				'confirm' === step && ! blocked && auto && fullSite
					? 'danger'
					: 'primary'
			}
			confirmNote={
				'confirm' === step && ! blocked
					? sprintf(
							( auto &&
								fullSite &&
								/* translators: %s: host name of the other site. */
								__(
									'Afterwards, log in to %s with a username and password from this site. Once replacing starts there, it can’t be stopped.',
									'transtrix'
								) ) ||
								( auto &&
									/* translators: %s: host name of the other site. */
									__(
										'Items already on %s are handled by that site’s own rule (kept, unless it was changed there). The import can be undone there from History.',
										'transtrix'
									) ) ||
								/* translators: %s: host name of the other site. */
								__(
									'Nothing changes on %s until someone there reviews what arrived.',
									'transtrix'
								),
							there
					  )
					: undefined
			}
			confirmDisabled={
				connect.isPending ||
				( 'key' === step && ! key.trim() ) ||
				( 'fix' === step && ! login.username )
			}
			locked={ connect.isPending }
			progress={ progress }
			result={
				<>
					<JobFile
						name={ there }
						meta={ total ? formatBytes( total ) : '' }
					/>
					{ imported && !! theirs.warnings?.length && (
						<JobNote>
							{ theirs.warnings
								.map( ( w ) =>
									/[.!?]$/.test( w ) ? w : `${ w }.`
								)
								.join( ' ' ) }
						</JobNote>
					) }
				</>
			}
			actions={
				<>
					<Button onClick={ onClose }>
						{ __( 'Close', 'transtrix' ) }
					</Button>
					{ remote?.url && (
						<Button
							as="a"
							data-primary
							variant="primary"
							href={ `${ remote.url.replace( /\/$/, '' ) }${
								( imported && fullSite && '/wp-login.php' ) ||
								( imported &&
									'/wp-admin/admin.php?page=transtrix#/history' ) ||
								'/wp-admin/admin.php?page=transtrix#/import'
							}` }
							target="_blank"
							rel="noreferrer"
						>
							{ sprintf(
								( imported &&
									fullSite &&
									/* translators: %s: host name of the other site. */
									__( 'Log in to %s', 'transtrix' ) ) ||
									( imported &&
										/* translators: %s: host name of the other site. */
										__(
											'Open History on %s',
											'transtrix'
										) ) ||
									/* translators: %s: host name of the other site. */
									__( 'Open Import on %s', 'transtrix' ),
								there
							) }
						</Button>
					) }
				</>
			}
			footer={ __(
				'This send is in History. The same key works for the next send until it expires or is cancelled on the other site.',
				'transtrix'
			) }
			error={ failure }
			retryLabel={
				( stalled &&
					'apply' === detail.phase &&
					__( 'Resume', 'transtrix' ) ) ||
				( stalled && sent
					? sprintf(
							/* translators: %s: amount already sent, e.g. 154 MB. */
							__( 'Resume from %s', 'transtrix' ),
							formatBytes( sent )
					  )
					: undefined )
			}
			failExtra={
				stalled &&
				'apply' !== detail.phase &&
				packageId && (
					<Button as="a" href={ downloadUrl( packageId ) }>
						<Icon name="download" />
						{ __( 'Download package', 'transtrix' ) }
					</Button>
				)
			}
			onConfirm={ onConfirm }
			onRetry={ stalled ? run : undefined }
			onClose={ onClose }
		/>
	);
};

const KeyInput = styled( Input )`
	width: 100%;
	font-family: ${ theme.font.mono };

	&[aria-invalid] {
		border-color: ${ theme.status.danger.fg };
	}
`;

const FieldError = styled.span`
	font-size: 12.5px;
	font-weight: 500;
	color: ${ theme.status.danger.fg };
`;

const FixRow = styled.div`
	display: grid;
	grid-template-columns: repeat( 2, minmax( 0, 1fr ) );
	gap: ${ theme.space.s3 };

	input {
		width: 100%;
	}

	@media ( max-width: ${ theme.breakpoints.small } ) {
		grid-template-columns: 1fr;
	}
`;

export default SendModal;
