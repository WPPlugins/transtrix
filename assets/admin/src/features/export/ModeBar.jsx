import styled from '@emotion/styled';
import { NavLink } from 'react-router-dom';
import theme from '../../styles/theme';
import Icon from '../../components/Icon';
import { __ } from '@wordpress/i18n';

const MODES = [
	{
		to: '/',
		end: true,
		icon: 'layers',
		label: __( 'Selected content', 'transtrix' ),
		hint: __(
			'Choose the content to move. Nothing else on the site is included.',
			'transtrix'
		),
	},
	{
		to: '/whole-site',
		end: false,
		icon: 'globe',
		label: __( 'Entire site', 'transtrix' ),
		hint: __(
			'Everything: database, media uploads, themes and plugins.',
			'transtrix'
		),
	},
];

/**
 * The two export modes.
 *
 * Selective is the default and the product; whole site is the escape hatch for
 * people who want the lot and do not want to choose. Both are cards with their
 * description visible, because testers missed "Entire site" as a plain toggle.
 * @param {Object} root0
 * @param {string} root0.active
 */
const ModeBar = ( { active } ) => (
	<Bar aria-labelledby="transtrix-mode-heading">
		<Heading id="transtrix-mode-heading">
			{ __( 'What do you want to export?', 'transtrix' ) }
		</Heading>
		<Options>
			{ MODES.map( ( mode ) => {
				const isActive = mode.to === active;

				return (
					<NavLink
						key={ mode.to }
						to={ mode.to }
						end={ mode.end }
						aria-current={ isActive ? 'page' : undefined }
					>
						<IconBox>
							<Icon name={ mode.icon } size={ 20 } />
						</IconBox>
						<Text>
							<strong>{ mode.label }</strong>
							<span>{ mode.hint }</span>
						</Text>
						<Radio aria-hidden="true" />
					</NavLink>
				);
			} ) }
		</Options>
	</Bar>
);

const Bar = styled.nav`
	margin: 0 0 ${ theme.space.s5 };
	padding: ${ theme.space.s4 };
	background: ${ theme.colors.accentWash };
	border: 1px solid ${ theme.colors.borderStrong };
	border-radius: ${ theme.radiusLg };
`;

const Heading = styled.h2`
	margin: 0 0 ${ theme.space.s3 };
	font-size: 13px;
	font-weight: 700;
	letter-spacing: 0.04em;
	text-transform: uppercase;
	color: ${ theme.colors.accentDark };
`;

const Options = styled.div`
	display: grid;
	grid-template-columns: repeat( 2, minmax( 0, 1fr ) );
	gap: ${ theme.space.s3 };

	@media ( max-width: ${ theme.breakpoints.small } ) {
		grid-template-columns: 1fr;
	}

	a {
		display: flex;
		align-items: center;
		gap: ${ theme.space.s3 };
		padding: ${ theme.space.s3 } ${ theme.space.s4 };
		background: ${ theme.colors.card };
		border: 2px solid ${ theme.colors.border };
		border-radius: ${ theme.radius };
		color: ${ theme.colors.fg };
		text-decoration: none;
		transition:
			border-color ${ theme.ease },
			box-shadow ${ theme.ease };
	}

	a:hover {
		border-color: ${ theme.colors.accent };
		box-shadow: ${ theme.shadowLift };
	}

	a:focus-visible {
		outline: 2px solid ${ theme.colors.accent };
		outline-offset: 2px;
		box-shadow: none;
	}

	a[aria-current='page'] {
		border-color: ${ theme.colors.accent };
		box-shadow: ${ theme.shadow };
	}

	@media ( prefers-reduced-motion: reduce ) {
		a {
			transition: none;
		}
	}
`;

const IconBox = styled.span`
	display: inline-flex;
	flex: none;
	align-items: center;
	justify-content: center;
	width: 40px;
	height: 40px;
	border-radius: ${ theme.radius };
	background: ${ theme.colors.muted };
	color: ${ theme.colors.mutedFg };

	a[aria-current='page'] & {
		background: ${ theme.colors.accent };
		color: ${ theme.colors.onPrimary };
	}
`;

const Text = styled.span`
	display: flex;
	flex: 1;
	flex-direction: column;
	gap: 2px;

	strong {
		font-size: 14.5px;
		font-weight: 600;
	}

	span {
		font-size: 13px;
		color: ${ theme.colors.mutedFg };
	}
`;

const Radio = styled.span`
	flex: none;
	width: 18px;
	height: 18px;
	border: 2px solid ${ theme.colors.borderStrong };
	border-radius: ${ theme.radiusPill };

	a[aria-current='page'] & {
		border: 5px solid ${ theme.colors.accent };
	}
`;

export default ModeBar;
