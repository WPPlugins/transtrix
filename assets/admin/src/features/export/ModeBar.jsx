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
 * people who want the lot and do not want to choose. The trailing hint changes
 * with the mode, so each side explains itself rather than relying on a legend.
 * @param {Object} root0
 * @param {string} root0.active
 */
const ModeBar = ( { active } ) => {
	const current = MODES.find( ( mode ) => mode.to === active ) || MODES[ 0 ];

	return (
		<Bar>
			<Label>{ __( 'Mode:', 'transtrix' ) }</Label>
			<Segmented aria-label={ __( 'Export mode', 'transtrix' ) }>
				{ MODES.map( ( mode ) => (
					<NavLink
						key={ mode.to }
						to={ mode.to }
						end={ mode.end }
						aria-current={ mode.to === active ? 'page' : undefined }
					>
						<Icon name={ mode.icon } size={ 16 } />
						{ mode.label }
					</NavLink>
				) ) }
			</Segmented>
			<Hint>{ current.hint }</Hint>
		</Bar>
	);
};

const Bar = styled.div`
	display: flex;
	align-items: center;
	gap: ${ theme.space.s3 };
	flex-wrap: wrap;
	margin: 0 0 ${ theme.space.s5 };
	padding-bottom: ${ theme.space.s4 };
	border-bottom: 1px solid ${ theme.colors.border };
`;

const Label = styled.span`
	font-size: 13px;
	font-weight: 700;
	letter-spacing: 0.04em;
	text-transform: uppercase;
	color: ${ theme.colors.primary };
`;

const Hint = styled.span`
	margin-left: auto;
	font-size: 13px;
	color: ${ theme.colors.mutedFg };

	@media ( max-width: ${ theme.breakpoints.small } ) {
		margin-left: 0;
		flex: 1 1 100%;
	}
`;

const Segmented = styled.nav`
	display: inline-flex;
	gap: 2px;
	background: ${ theme.colors.muted };
	border: 1px solid ${ theme.colors.border };
	border-radius: ${ theme.radius };
	padding: 4px;

	a {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		padding: 7px ${ theme.space.s4 };
		font-size: 13.5px;
		font-weight: 600;
		color: ${ theme.colors.mutedFg };
		border: 1px solid transparent;
		border-radius: ${ theme.radiusSm };
		text-decoration: none;
	}

	a:hover {
		color: ${ theme.colors.primary };
		text-decoration: none;
	}

	a[aria-current='page'] {
		background: ${ theme.colors.card };
		color: ${ theme.colors.primary };
		border-color: ${ theme.colors.borderStrong };
		box-shadow: ${ theme.shadow };
	}
`;

export default ModeBar;
