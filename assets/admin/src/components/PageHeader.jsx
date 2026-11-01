import styled from '@emotion/styled';
import { __ } from '@wordpress/i18n';
import { Link } from 'react-router-dom';
import theme from '../styles/theme';
import Icon from './Icon';

/**
 * The canvas title bar: name, breadcrumb, version. One per screen.
 *
 * crumbs: [ { label, to? } ] — the last one is the current page.
 * @param {Object} root0
 * @param {string} root0.title
 * @param {Array}  root0.crumbs
 * @param {string} root0.version
 * @param {*}      root0.actions
 */
const PageHeader = ( { title, crumbs = [], version, actions } ) => (
	<Bar>
		<div className="lead">
			<h1>{ title }</h1>
			{ !! crumbs.length && (
				<Crumbs aria-label={ __( 'Breadcrumb', 'transtrix' ) }>
					{ crumbs.map( ( crumb, index ) => {
						const last = index === crumbs.length - 1;

						return (
							<span key={ crumb.label }>
								{ 0 !== index && (
									<Icon
										name="chevron-right"
										size={ 12 }
										className="sep"
									/>
								) }
								{ last || ! crumb.to ? (
									<span
										aria-current={
											last ? 'page' : undefined
										}
									>
										{ crumb.label }
									</span>
								) : (
									<Link to={ crumb.to }>{ crumb.label }</Link>
								) }
							</span>
						);
					} ) }
				</Crumbs>
			) }
		</div>
		{ actions }
		{ version && <Version>v{ version }</Version> }
	</Bar>
);

const Bar = styled.header`
	display: flex;
	align-items: center;
	gap: ${ theme.space.s4 };
	padding: ${ theme.space.s5 } ${ theme.space.s6 } ${ theme.space.s4 };
	background: ${ theme.colors.card };
	border-bottom: 1px solid ${ theme.colors.border };
	flex-wrap: wrap;

	.lead {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: ${ theme.space.s4 };
		min-width: 0;
	}

	h1 {
		margin: 0;
		padding: 0;
		font-size: 20px;
		font-weight: 600;
		letter-spacing: -0.01em;
		color: ${ theme.colors.primary };
	}

	@media ( max-width: ${ theme.breakpoints.medium } ) {
		padding-left: ${ theme.space.s4 };
		padding-right: ${ theme.space.s4 };
	}
`;

/* Divider keeps the trail from reading as part of the logo lockup. */
const Crumbs = styled.nav`
	display: flex;
	align-items: center;
	padding-left: ${ theme.space.s4 };
	border-left: 1px solid ${ theme.colors.border };
	line-height: 24px;
	font-size: 13px;
	color: ${ theme.colors.mutedFg };

	> span {
		display: inline-flex;
		align-items: center;
	}

	a {
		color: ${ theme.colors.mutedFg };
		text-decoration: none;
	}

	a:hover {
		color: ${ theme.colors.accent };
	}

	.sep {
		margin: 0 6px;
		opacity: 0.5;
	}

	[aria-current] {
		color: ${ theme.colors.primary };
		font-weight: 600;
	}
`;

const Version = styled.span`
	margin-left: auto;
	flex: none;
	font-family: ${ theme.font.mono };
	font-size: 12px;
	color: ${ theme.colors.mutedFg };
	border: 1px solid ${ theme.colors.border };
	border-radius: ${ theme.radiusPill };
	padding: 2px 10px;
`;

export default PageHeader;
