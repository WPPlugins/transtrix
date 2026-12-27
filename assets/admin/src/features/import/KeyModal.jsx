import { useEffect, useState } from '@wordpress/element';
import styled from '@emotion/styled';
import { __, sprintf } from '@wordpress/i18n';
import { toast } from 'react-toastify';
import theme from '../../styles/theme';
import { Icon, Modal } from '../../components';

/**
 * Minutes and seconds until a time, as m:ss; ticks once a second.
 *
 * @param {number} expiresAt Unix time.
 * @return {string} Clock text.
 */
export const useCountdown = ( expiresAt ) => {
	const [ now, setNow ] = useState( () => Date.now() );

	useEffect( () => {
		const id = setInterval( () => setNow( Date.now() ), 1000 );

		return () => clearInterval( id );
	}, [] );

	const left = Math.max( 0, Math.round( expiresAt - now / 1000 ) );
	const hours = Math.floor( left / 3600 );
	const minutes = Math.floor( ( left % 3600 ) / 60 );
	const seconds = String( left % 60 ).padStart( 2, '0' );

	return hours
		? `${ hours }:${ String( minutes ).padStart( 2, '0' ) }:${ seconds }`
		: `${ minutes }:${ seconds }`;
};

/**
 * The key, shown once, with what to do with it.
 *
 * @param {Object}   props
 * @param {string}   props.text      The key.
 * @param {number}   props.expiresAt Unix time it stops working.
 * @param {boolean}  props.auto      What arrives is imported by itself, not held for review.
 * @param {boolean}  props.busy      A cancel is in flight.
 * @param {Function} props.onCancel  Cancel the key.
 * @param {Function} props.onClose   Keep the key and close.
 */
const KeyModal = ( { text, expiresAt, auto, busy, onCancel, onClose } ) => {
	const [ copied, setCopied ] = useState( false );
	const left = useCountdown( expiresAt );

	const copy = async () => {
		try {
			await window.navigator.clipboard.writeText( text );
			setCopied( true );
			setTimeout( () => setCopied( false ), 1500 );
		} catch {
			toast.error(
				__( 'Could not copy. Select the text instead.', 'transtrix' )
			);
		}
	};

	return (
		<Modal
			title={ __( 'Your connection key', 'transtrix' ) }
			icon={
				<Mark aria-hidden="true">
					<Icon name="key" size={ 18 } />
				</Mark>
			}
			onClose={ onClose }
			onConfirm={ onClose }
			confirmLabel={ __( 'Done', 'transtrix' ) }
			closeLabel={ __( 'Close', 'transtrix' ) }
			busy={ busy }
		>
			<p>
				{ __(
					'Paste it on the site you are bringing content from. That site then sends straight to this one.',
					'transtrix'
				) }
			</p>
			<KeyRow>
				<code title={ text }>{ text }</code>
				<button type="button" onClick={ copy }>
					<Icon name={ copied ? 'check' : 'copy' } />
					{ copied
						? __( 'Copied', 'transtrix' )
						: __( 'Copy', 'transtrix' ) }
				</button>
				<span className="screen-reader-text" aria-live="polite">
					{ copied ? __( 'Copied', 'transtrix' ) : '' }
				</span>
			</KeyRow>
			<Pills>
				<span className="live">
					<i aria-hidden="true" />
					{ expiresAt
						? sprintf(
								/* translators: %s: time left, m:ss. */
								__( 'expires in %s', 'transtrix' ),
								left
						  )
						: __(
								'does not expire, cancel it when done',
								'transtrix'
						  ) }
				</span>
				<span>{ __( 'works for every send', 'transtrix' ) }</span>
			</Pills>
			<Steps>
				<li>
					<span className="num">1</span>
					<span>
						{ __(
							'On the other site, open Transtrix, then Export, and pick what to send.',
							'transtrix'
						) }
					</span>
				</li>
				<li>
					<span className="num">2</span>
					<span>
						{ __(
							'Choose “Send to another site” and paste this key.',
							'transtrix'
						) }
					</span>
				</li>
				<li>
					<span className="num">3</span>
					<span>
						{ auto
							? __(
									'That is all. What arrives is imported here by itself; an entire site replaces this one.',
									'transtrix'
							  )
							: __(
									'Come back here. What arrives waits for your review; nothing is written before that.',
									'transtrix'
							  ) }
					</span>
				</li>
			</Steps>
			<Small>
				{ auto
					? __(
							'Anyone with this key can add content to this site, or replace it entirely, as often as they like until it expires or you cancel it. Share it only with the person moving the content.',
							'transtrix'
					  )
					: __(
							'Anyone with this key can send to this site until it expires or you cancel it. Share it only with the person moving the content.',
							'transtrix'
					  ) }{ ' ' }
				<LinkButton
					type="button"
					onClick={ onCancel }
					disabled={ busy }
				>
					{ __( 'Cancel this key', 'transtrix' ) }
				</LinkButton>
			</Small>
		</Modal>
	);
};

const Mark = styled.span`
	display: grid;
	place-items: center;
	width: 32px;
	height: 32px;
	border-radius: ${ theme.radiusPill };
	background: ${ theme.colors.accentWash };
	color: ${ theme.colors.accent };
`;

const KeyRow = styled.div`
	display: flex;
	align-items: stretch;
	overflow: hidden;
	margin: ${ theme.space.s4 } 0 ${ theme.space.s3 };
	background: ${ theme.colors.bg };
	border: 1px solid ${ theme.colors.borderStrong };
	border-radius: ${ theme.radius };

	code {
		flex: 1;
		min-width: 0;
		align-self: center;
		padding: ${ theme.space.s3 } ${ theme.space.s4 };
		background: none;
		font-family: ${ theme.font.mono };
		font-size: 13px;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		color: ${ theme.colors.fg };
	}

	button {
		flex: none;
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 0 ${ theme.space.s4 };
		border: 0;
		background: ${ theme.colors.accent };
		color: ${ theme.colors.onPrimary };
		font: inherit;
		font-weight: 600;
		cursor: pointer;
	}

	button:hover {
		background: ${ theme.colors.accentDark };
	}

	button:focus-visible {
		outline: 2px solid ${ theme.colors.accentDark };
		outline-offset: -4px;
	}
`;

const Pills = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: ${ theme.space.s2 };
	margin: 0 0 ${ theme.space.s4 };

	span {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 4px 12px;
		border-radius: ${ theme.radiusPill };
		background: ${ theme.colors.bg };
		border: 1px solid ${ theme.colors.border };
		font-size: 12.5px;
		color: ${ theme.colors.mutedFg };
		font-variant-numeric: tabular-nums;
	}

	.live {
		background: ${ theme.colors.accentWash };
		border-color: transparent;
		color: ${ theme.colors.accent };
	}

	i {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: ${ theme.colors.accent };
	}
`;

const Steps = styled.ol`
	margin: 0 0 ${ theme.space.s4 };
	padding: 0;
	list-style: none;
	display: flex;
	flex-direction: column;
	gap: ${ theme.space.s3 };

	li {
		display: grid;
		grid-template-columns: 24px minmax( 0, 1fr );
		gap: ${ theme.space.s3 };
		align-items: start;
		margin: 0;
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
`;

const Small = styled.p`
	margin: 0;
	font-size: 12.5px;
`;

const LinkButton = styled.button`
	padding: 0;
	border: 0;
	background: none;
	color: ${ theme.status.danger.fg };
	font: inherit;
	font-weight: 600;
	text-decoration: underline;
	text-underline-offset: 2px;
	cursor: pointer;

	&:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
`;

export default KeyModal;
