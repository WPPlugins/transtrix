import { useState } from '@wordpress/element';
import { useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import styled from '@emotion/styled';
import { __, sprintf } from '@wordpress/i18n';
import theme from '../../styles/theme';
import {
	Button,
	ButtonRow,
	Card,
	Icon,
	Notice,
	Skeleton,
	StatusPill,
} from '../../components';
import { toast } from 'react-toastify';
import KeyModal, { useCountdown } from './KeyModal';
import {
	receiveKeys,
	useCancelKey,
	useCreateKey,
	useReceive,
} from '../../hooks/useReceive';
import { formatBytes, sectionLabel } from '../../helpers';
import { deleteJob } from '../../api/jobs';

const DISMISSED = 'transtrix-dismissed-arrivals';

// "Not now" is remembered in this browser, so a reload does not bring the card back.
const readDismissed = () => {
	try {
		return JSON.parse( window.localStorage.getItem( DISMISSED ) ) || [];
	} catch ( e ) {
		return [];
	}
};

const rememberDismissed = ( id ) => {
	try {
		window.localStorage.setItem(
			DISMISSED,
			JSON.stringify( [ ...readDismissed(), id ].slice( -20 ) )
		);
	} catch ( e ) {
		// Storage blocked: the card simply comes back on the next visit.
	}
};

const Countdown = ( { expiresAt } ) => useCountdown( expiresAt );

/**
 * The second way in: another site sends here.
 *
 * One row under the dropzone that changes in place: no key, waiting, receiving,
 * arrived, turned off. Whatever arrives is handed to the same screens an
 * uploaded package goes to.
 *
 * @param {Object}   props
 * @param {Function} props.onOpen Open a stored package for review; given what the upload route returns.
 */
const ReceiveRow = ( { onOpen } ) => {
	const { data, isLoading, isError } = useReceive();
	const create = useCreateKey();
	const cancel = useCancelKey();
	// The key text exists only in the answer that created it.
	const [ shown, setShown ] = useState( null );
	const [ dismissed, setDismissed ] = useState( readDismissed );
	const [ deleting, setDeleting ] = useState( false );
	const client = useQueryClient();

	if ( isLoading ) {
		return (
			<Row aria-busy="true" aria-live="polite">
				<Skeleton width="40px" height="40px" />
				<div className="body">
					<Skeleton width="220px" height="14px" />
					<Skeleton
						width="70%"
						height="12px"
						style={ { marginTop: 8 } }
					/>
				</div>
				<Skeleton width="180px" height="36px" />
			</Row>
		);
	}

	// Editors can import but not create a key; the route says no and the row stays out of the way.
	if ( isError || ! data ) {
		return null;
	}

	const { enabled, auto, key, incoming, applying, arrived } = data;

	const createKey = () =>
		create.mutate( undefined, { onSuccess: ( made ) => setShown( made ) } );

	const cancelKey = () =>
		cancel.mutate( undefined, { onSuccess: () => setShown( null ) } );

	const modal = shown && key && (
		<KeyModal
			text={ shown.text }
			expiresAt={ shown.expires_at }
			auto={ auto }
			busy={ cancel.isPending }
			onCancel={ cancelKey }
			onClose={ () => setShown( null ) }
		/>
	);

	if ( key && applying ) {
		return (
			<Row aria-live="polite">
				<span className="tile">
					<Icon name="transfer" size={ 20 } />
				</span>
				<div className="body">
					<h3>
						{ sprintf(
							/* translators: %s: host name of the sending site. */
							'full-site' === applying.kind
								? __(
										'Replacing this site with %s',
										'transtrix'
								  )
								: __( 'Importing what %s sent', 'transtrix' ),
							key.claimed_by
						) }
						<StatusPill tone="new" icon="arrow-path">
							{ __( 'Running', 'transtrix' ) }
						</StatusPill>
					</h3>
					<Bar
						value={ applying.done }
						max={ applying.total || 1 }
						aria-label={ __( 'Importing', 'transtrix' ) }
					/>
					<p>
						{ __(
							'Started from the other site with your key. Don’t edit this site until it finishes; the result will be in History.',
							'transtrix'
						) }
					</p>
				</div>
			</Row>
		);
	}

	if ( arrived && ! dismissed.includes( arrived.package_id ) ) {
		const fullSite = 'full-site' === arrived.kind;
		const notNow = () => {
			rememberDismissed( arrived.package_id );
			setDismissed( readDismissed() );
		};
		const remove = async () => {
			setDeleting( true );

			try {
				await deleteJob( arrived.job_id );
				client.invalidateQueries( { queryKey: receiveKeys.all } );
			} catch ( error ) {
				toast.error( error.message );
			} finally {
				setDeleting( false );
			}
		};

		return (
			<Arrived role="status">
				<h3>
					<Icon name="check" size={ 16 } />
					{ fullSite
						? sprintf(
								/* translators: %s: host name of the sending site. */
								__(
									'An entire site arrived from %s',
									'transtrix'
								),
								arrived.from
						  )
						: sprintf(
								/* translators: %s: host name of the sending site. */
								__( 'Arrived from %s', 'transtrix' ),
								arrived.from
						  ) }
				</h3>
				<p className="meta">
					{ [
						fullSite ? null : sectionLabel( arrived.module_id ),
						formatBytes( arrived.size ),
						fullSite
							? __( 'This site has not changed.', 'transtrix' )
							: __( 'Nothing is written yet.', 'transtrix' ),
					]
						.filter( Boolean )
						.join( ' · ' ) }
				</p>
				{ !! arrived.missing && (
					<Notice tone="warn" style={ { margin: '12px 0 0' } }>
						<p>
							{ sprintf(
								/* translators: %s: name of a plugin, e.g. WooCommerce. */
								__(
									'%s is not active on this site, so this can’t be imported here. Activate it and review again, or delete it.',
									'transtrix'
								),
								arrived.missing
							) }
						</p>
					</Notice>
				) }
				<ButtonRow style={ { marginTop: 16 } }>
					<Button
						variant={ fullSite ? 'danger' : 'primary' }
						size="lg"
						disabled={ !! arrived.missing || deleting }
						onClick={ () =>
							onOpen( {
								package_id: arrived.package_id,
								filename: arrived.filename,
								size: arrived.size,
								kind: arrived.kind,
							} )
						}
					>
						{ fullSite
							? __( 'Replace this site', 'transtrix' )
							: __( 'Review what will change', 'transtrix' ) }
					</Button>
					<Button onClick={ notNow } disabled={ deleting }>
						{ __( 'Not now', 'transtrix' ) }
					</Button>
					<Button
						variant="danger"
						onClick={ remove }
						disabled={ deleting }
					>
						{ deleting
							? __( 'Deleting…', 'transtrix' )
							: __( 'Delete it', 'transtrix' ) }
					</Button>
				</ButtonRow>
				<p className="hint">
					{ __(
						'It also stays in History, where you can open or delete it later.',
						'transtrix'
					) }{ ' ' }
					<Link to="/history">
						{ __( 'View in History', 'transtrix' ) }
					</Link>
				</p>
			</Arrived>
		);
	}

	if ( ! enabled ) {
		return (
			<Row data-quiet>
				<span className="tile">
					<Icon name="lock" size={ 20 } />
				</span>
				<div className="body">
					<h3>
						{ __(
							'Receiving from another site is turned off',
							'transtrix'
						) }
					</h3>
					<p>
						{ __(
							'No key can be created. Uploading a package still works.',
							'transtrix'
						) }
					</p>
				</div>
				<Button as={ Link } to="/settings">
					{ __( 'Change in Settings', 'transtrix' ) }
				</Button>
			</Row>
		);
	}

	if ( key && incoming ) {
		const pct = incoming.total
			? Math.floor( ( incoming.received / incoming.total ) * 100 )
			: 0;

		return (
			<Row aria-live="polite">
				<span className="tile">
					<Icon name="transfer" size={ 20 } />
				</span>
				<div className="body">
					<h3>
						{ key.claimed_by
							? sprintf(
									/* translators: %s: host name of the sending site. */
									__( 'Receiving from %s', 'transtrix' ),
									key.claimed_by
							  )
							: __( 'Receiving', 'transtrix' ) }
						<StatusPill tone="new" icon="arrow-right">
							{ `${ pct }%` }
						</StatusPill>
					</h3>
					<Bar
						value={ incoming.received }
						max={ incoming.total || 1 }
						aria-label={ __( 'Receiving', 'transtrix' ) }
					/>
					<p>
						{ sprintf(
							/* translators: 1: amount received, 2: total size. */
							__(
								'%1$s of %2$s. Nothing on this site changes while it arrives.',
								'transtrix'
							),
							formatBytes( incoming.received ),
							formatBytes( incoming.total )
						) }
					</p>
				</div>
				<Button
					variant="danger"
					disabled={ cancel.isPending }
					onClick={ cancelKey }
				>
					{ __( 'Stop', 'transtrix' ) }
				</Button>
			</Row>
		);
	}

	if ( key ) {
		return (
			<>
				{ modal }
				<Row aria-live="polite">
					<span className="tile">
						<Icon name="key" size={ 20 } />
					</span>
					<div className="body">
						<h3>
							{ __( 'Waiting for the other site', 'transtrix' ) }
							<StatusPill tone="update" icon="clock">
								{ key.expires_at ? (
									<>
										{ __( 'Key expires in', 'transtrix' ) }{ ' ' }
										<Countdown
											expiresAt={ key.expires_at }
										/>
									</>
								) : (
									__( 'Key does not expire', 'transtrix' )
								) }
							</StatusPill>
						</h3>
						<p>
							{ auto
								? __(
										'What arrives is imported by itself. This page shows it as it happens.',
										'transtrix'
								  )
								: __(
										'This page updates by itself when something arrives. Nothing is written until you review it.',
										'transtrix'
								  ) }
						</p>
					</div>
					<Button disabled={ create.isPending } onClick={ createKey }>
						{ create.isPending
							? __( 'Creating…', 'transtrix' )
							: __( 'New key', 'transtrix' ) }
					</Button>
					<Button
						variant="danger"
						disabled={ cancel.isPending }
						onClick={ cancelKey }
					>
						{ __( 'Cancel key', 'transtrix' ) }
					</Button>
				</Row>
			</>
		);
	}

	return (
		<Row>
			<span className="tile">
				<Icon name="transfer" size={ 20 } />
			</span>
			<div className="body">
				<h3>{ __( 'Or receive from another site', 'transtrix' ) }</h3>
				<p>
					{ auto
						? __(
								'No file to move. Create a key, paste it on the other site, and it sends and imports straight here.',
								'transtrix'
						  )
						: __(
								'No file to move. Create a key, paste it on the other site, and it sends straight here.',
								'transtrix'
						  ) }
				</p>
			</div>
			<Button disabled={ create.isPending } onClick={ createKey }>
				<Icon name="key" />
				{ create.isPending
					? __( 'Creating…', 'transtrix' )
					: __( 'Create connection key', 'transtrix' ) }
			</Button>
		</Row>
	);
};

const Row = styled( Card )`
	display: flex;
	align-items: center;
	gap: ${ theme.space.s4 };
	margin-top: ${ theme.space.s4 };
	padding: ${ theme.space.s4 } ${ theme.space.s5 };

	&[data-quiet] {
		background: #fcfdfe;
		border-style: dashed;
		box-shadow: none;
	}

	.tile {
		display: grid;
		place-items: center;
		flex: none;
		width: 40px;
		height: 40px;
		border-radius: ${ theme.radius };
		background: ${ theme.colors.accentWash };
		color: ${ theme.colors.accent };
	}

	&[data-quiet] .tile {
		background: ${ theme.colors.muted };
		color: ${ theme.colors.mutedFg };
	}

	.body {
		flex: 1 1 auto;
		min-width: 0;
	}

	h3 {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: ${ theme.space.s2 };
		margin: 0;
		font-size: 14.5px;
		font-weight: 600;
		color: ${ theme.colors.primary };
	}

	p {
		margin: 2px 0 0;
		font-size: 13px;
		color: ${ theme.colors.mutedFg };
	}

	> button,
	> a {
		flex: none;
	}

	@media ( max-width: ${ theme.breakpoints.small } ) {
		flex-wrap: wrap;
	}
`;

// The treatment the app already uses for "Your package is ready".
const Arrived = styled( Card )`
	margin-top: ${ theme.space.s4 };
	border-color: ${ theme.status.ok.fg };
	background: ${ theme.status.ok.wash };

	&:hover {
		border-color: ${ theme.status.ok.fg };
	}

	h3 {
		display: flex;
		align-items: center;
		gap: 6px;
		margin: 0;
		font-size: 15px;
		color: ${ theme.status.ok.fg };
	}

	.meta {
		margin: ${ theme.space.s1 } 0 0;
		font-size: 13px;
	}

	.hint {
		margin: ${ theme.space.s3 } 0 0;
		font-size: 12.5px;
		color: ${ theme.colors.mutedFg };
	}
`;

const Bar = styled.progress`
	display: block;
	width: 100%;
	height: 8px;
	margin: ${ theme.space.s2 } 0 ${ theme.space.s1 };
	border: 0;
	border-radius: ${ theme.radiusPill };
	background: ${ theme.colors.muted };
	overflow: hidden;
	appearance: none;

	&::-webkit-progress-bar {
		background: ${ theme.colors.muted };
	}

	&::-webkit-progress-value {
		background: ${ theme.colors.accent };
	}

	&::-moz-progress-bar {
		background: ${ theme.colors.accent };
	}
`;

export default ReceiveRow;
