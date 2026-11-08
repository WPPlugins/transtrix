import { useEffect } from '@wordpress/element';
import styled from '@emotion/styled';
import theme from '../styles/theme';
import Button from './Button';
import Icon from './Icon';
import { __ } from '@wordpress/i18n';

/**
 * Confirmation modal. Every irreversible action goes through one.
 * @param {Object}   root0
 * @param {string}   root0.title
 * @param {*}        root0.icon         Optional mark shown before the title.
 * @param {*}        root0.children
 * @param {Function} root0.onClose
 * @param {Function} root0.onConfirm
 * @param {string}   root0.confirmLabel
 * @param {boolean}  root0.busy
 * @param {string}   root0.tone
 * @param {string}   root0.closeLabel
 */
const Modal = ( {
	title,
	icon,
	children,
	onClose,
	onConfirm,
	confirmLabel,
	busy = false,
	tone = 'primary',
	closeLabel,
} ) => {
	useEffect( () => {
		const onKey = ( event ) => {
			if ( 'Escape' === event.key ) {
				onClose();
			}
		};

		document.addEventListener( 'keydown', onKey );

		return () => document.removeEventListener( 'keydown', onKey );
	}, [ onClose ] );

	return (
		<Backdrop onMouseDown={ onClose }>
			<Dialog
				role="dialog"
				aria-modal="true"
				aria-label={ title }
				onMouseDown={ ( event ) => event.stopPropagation() }
			>
				<CloseX onClick={ onClose } disabled={ busy } />
				<h2>
					{ icon }
					{ title }
				</h2>
				<Body>{ children }</Body>
				<Actions>
					<Button onClick={ onClose } disabled={ busy }>
						{ closeLabel ?? __( 'Cancel', 'transtrix' ) }
					</Button>
					{ onConfirm && (
						<Button
							// A dialog must move focus inside when it opens.
							// eslint-disable-next-line jsx-a11y/no-autofocus
							autoFocus
							variant={ tone }
							onClick={ onConfirm }
							disabled={ busy }
						>
							{ busy
								? __( 'Working…', 'transtrix' )
								: confirmLabel }
						</Button>
					) }
				</Actions>
			</Dialog>
		</Backdrop>
	);
};

const Backdrop = styled.div`
	position: fixed;
	inset: 0;
	background: rgba( 15, 23, 42, 0.45 );
	backdrop-filter: blur( 3px );
	display: flex;
	align-items: center;
	justify-content: center;
	z-index: 100000;
	padding: ${ theme.space.s4 };
	animation: transtrix-modal-dim 160ms ease-out;

	@keyframes transtrix-modal-dim {
		from {
			background: rgba( 15, 23, 42, 0 );
			backdrop-filter: blur( 0 );
		}
	}

	@media ( prefers-reduced-transparency: reduce ) {
		background: rgba( 15, 23, 42, 0.7 );
		backdrop-filter: none;
	}

	@media ( prefers-reduced-motion: reduce ) {
		animation: none;
	}
`;

/**
 * Top-right dismiss control shared by every dialog. Parent must be
 * position: relative.
 * @param {Object}   root0
 * @param {Function} root0.onClick
 * @param {boolean}  root0.disabled
 */
export const CloseX = ( { onClick, disabled = false } ) => (
	<XButton
		type="button"
		onClick={ onClick }
		disabled={ disabled }
		aria-label={ __( 'Close', 'transtrix' ) }
	>
		<Icon name="x" />
	</XButton>
);

const XButton = styled.button`
	position: absolute;
	top: ${ theme.space.s3 };
	right: ${ theme.space.s3 };
	display: inline-flex;
	align-items: center;
	justify-content: center;
	width: 32px;
	height: 32px;
	padding: 0;
	border: 0;
	border-radius: ${ theme.radius };
	background: transparent;
	color: ${ theme.colors.mutedFg };
	cursor: pointer;

	svg {
		width: 18px;
		height: 18px;
	}

	&:hover:not( :disabled ) {
		background: ${ theme.colors.muted };
		color: ${ theme.colors.fg };
	}

	&:focus-visible {
		outline: 2px solid ${ theme.colors.accent };
		outline-offset: 2px;
	}

	&:disabled {
		opacity: 0.4;
		cursor: not-allowed;
	}
`;

const Dialog = styled.div`
	position: relative;
	background: ${ theme.colors.card };
	border-radius: ${ theme.radiusLg };
	box-shadow: ${ theme.shadowLift };
	padding: ${ theme.space.s5 };
	width: min( 520px, 100% );
	max-height: calc( 100vh - 32px );
	display: flex;
	flex-direction: column;
	animation: transtrix-modal-in 180ms cubic-bezier( 0.2, 0.8, 0.4, 1 );

	/* Materializes rather than just fading — scale and opacity together read
	   as a surface arriving, not a flat cross-fade. */
	@keyframes transtrix-modal-in {
		from {
			opacity: 0;
			transform: scale( 0.96 );
		}
	}

	@media ( prefers-reduced-motion: reduce ) {
		animation: none;
	}

	h2 {
		display: flex;
		align-items: center;
		gap: ${ theme.space.s3 };
		margin: 0 0 ${ theme.space.s3 };
		padding-right: ${ theme.space.s6 };
		font-size: 18px;
	}
`;

const Body = styled.div`
	color: ${ theme.colors.mutedFg };
	margin-bottom: ${ theme.space.s5 };
	min-height: 0;
	overflow-y: auto;
	overscroll-behavior: contain;
`;

const Actions = styled.div`
	display: flex;
	justify-content: flex-end;
	gap: ${ theme.space.s3 };
`;

export default Modal;
