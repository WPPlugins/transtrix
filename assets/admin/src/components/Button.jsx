import styled from '@emotion/styled';
import theme from '../styles/theme';

/**
 * variant: secondary (default) | primary | danger. size: sm | md | lg.
 * @param {Object} root0
 * @param {string} root0.variant
 * @param {string} root0.size
 * @param {string} root0.as
 */
const Button = ( { variant = 'secondary', size = 'md', as, ...props } ) => (
	<StyledButton
		as={ as }
		data-variant={ variant }
		data-size={ size }
		{ ...props }
	/>
);

const StyledButton = styled.button`
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 7px;
	min-height: 36px;
	padding: 7px ${ theme.space.s4 };
	border-radius: ${ theme.radius };
	border: 1px solid ${ theme.colors.borderStrong };
	background: ${ theme.colors.card };
	color: ${ theme.colors.primary };
	font: inherit;
	font-weight: 500;
	line-height: 1.4;
	text-decoration: none;
	cursor: pointer;
	transition:
		background ${ theme.ease },
		border-color ${ theme.ease },
		color ${ theme.ease },
		transform 100ms ease-out;

	&:hover:not( :disabled ) {
		background: ${ theme.colors.muted };
		color: ${ theme.colors.primary };
		text-decoration: none;
	}

	/* Feedback lives on the press, not the release — a button that only
	   reacts on click-up reads as unresponsive while held. */
	&:active:not( :disabled ) {
		transform: scale( 0.97 );
	}

	@media ( prefers-reduced-motion: reduce ) {
		&:active:not( :disabled ) {
			transform: none;
		}
	}

	&[data-size='sm'] {
		min-height: 30px;
		padding: 4px ${ theme.space.s3 };
		font-size: 12.5px;
	}

	&[data-size='lg'] {
		min-height: 44px;
		padding: 10px ${ theme.space.s5 };
		font-size: 15px;
	}

	&[data-variant='primary'] {
		background: ${ theme.colors.accent };
		border-color: ${ theme.colors.accent };
		color: ${ theme.colors.onPrimary };
	}

	&[data-variant='primary']:hover:not( :disabled ) {
		background: ${ theme.colors.accentDark };
		border-color: ${ theme.colors.accentDark };
		color: ${ theme.colors.onPrimary };
	}

	&[data-variant='danger'] {
		color: ${ theme.status.danger.fg };
		border-color: #f5cfcf;
		background: ${ theme.colors.card };
	}

	&[data-variant='danger']:hover:not( :disabled ) {
		background: ${ theme.status.danger.wash };
		color: ${ theme.status.danger.fg };
	}

	&:disabled,
	&[aria-disabled='true'] {
		opacity: 0.5;
		cursor: not-allowed;
		pointer-events: none;
	}
`;

export const ButtonRow = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: ${ theme.space.s3 };
	align-items: center;
`;

export default Button;
