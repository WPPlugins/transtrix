import { QueryClientProvider } from '@tanstack/react-query';
import { HashRouter, NavLink, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import styled from '@emotion/styled';
import 'react-toastify/dist/ReactToastify.css';
import 'tippy.js/dist/tippy.css';
import queryClient from './queryClient';
import AppProvider from './context/AppContext';
import GlobalStyles from './styles/GlobalStyles';
import theme from './styles/theme';
import AppRoutes from './routes';
import { Icon, LogoLockup, PageHeader } from './components';
import { useHistory } from './hooks/useHistory';
import { useCrumbs } from './hooks/useCrumbs';
import { useAdminMenuSync } from './hooks/useAdminMenuSync';
import { __ } from '@wordpress/i18n';

// The arrows describe where content goes, not which browser action you take:
// export sends content out of this site, import brings it in. The other reading
// — "you download a file, you upload a file" — is what WordPress core uses and
// what the first pass copied, and it reads backwards to most people.
// Export owns three routes — the module list, a module's detail and the whole
// site screen — so its tab cannot lean on NavLink's own path matching.
const ALL_TABS = [
	{
		to: '/',
		label: __( 'Export', 'transtrix' ),
		icon: 'upload',
		owns: [ '/export', '/whole-site' ],
	},
	{
		to: '/import',
		label: __( 'Import', 'transtrix' ),
		icon: 'download',
	},
	{
		to: '/history',
		label: __( 'History', 'transtrix' ),
		icon: 'clock',
		badge: true,
	},
	{
		to: '/settings',
		label: __( 'Settings', 'transtrix' ),
		icon: 'cog',
	},
];

const config = window.transtrix || {};

// Settings save through an administrator-only route, so only administrators
// see the tab.
const TABS = ALL_TABS.filter(
	( tab ) => '/settings' !== tab.to || Boolean( config.canManageOptions )
);

/**
 * The shell sits inside the providers because the History count comes from the
 * same query the History screen uses, so the number in the tab and the rows on
 * the page can never disagree.
 */
const Shell = () => {
	const { data: history } = useHistory( 20 );
	const crumbs = useCrumbs();
	const { pathname } = useLocation();
	const current =
		TABS.find(
			( tab ) =>
				pathname === tab.to ||
				( '/' !== tab.to && pathname.startsWith( tab.to ) ) ||
				( tab.owns || [] ).some( ( path ) =>
					pathname.startsWith( path )
				)
		) || TABS[ 0 ];

	useAdminMenuSync( current.to, current.label );

	return (
		<>
			<GlobalStyles />
			<PageHeader
				title={ <LogoLockup /> }
				crumbs={ crumbs }
				version={ config.version }
			/>
			<Tabs aria-label={ __( 'Transtrix', 'transtrix' ) }>
				{ TABS.map( ( tab ) => (
					<NavLink
						key={ tab.to }
						to={ tab.to }
						end={ !! tab.owns }
						className={ ( { isActive } ) =>
							isActive ||
							( tab.owns || [] ).some( ( path ) =>
								pathname.startsWith( path )
							)
								? 'active'
								: undefined
						}
					>
						<Icon name={ tab.icon } size={ 16 } />
						{ tab.label }
						{ !! tab.badge && !! history?.length && (
							<Badge>{ history.length }</Badge>
						) }
					</NavLink>
				) ) }
			</Tabs>
			<Main>
				<AppRoutes />
			</Main>
		</>
	);
};

const App = () => (
	<QueryClientProvider client={ queryClient }>
		<HashRouter>
			<AppProvider>
				<Shell />
				<ToastContainer
					position="bottom-right"
					autoClose={ 4000 }
					newestOnTop
					theme="colored"
					// Above Modal and JobModal (100000), whose blur covers the page.
					style={ { '--toastify-z-index': 100001 } }
				/>
			</AppProvider>
		</HashRouter>
	</QueryClientProvider>
);

const Badge = styled.span`
	margin-left: 6px;
	padding: 1px 7px;
	border-radius: 999px;
	background: ${ theme.colors.muted };
	color: ${ theme.colors.mutedFg };
	font-size: 11px;
	font-weight: 700;
`;

const Tabs = styled.nav`
	display: flex;
	gap: ${ theme.space.s2 };
	flex-wrap: wrap;
	padding: 0 ${ theme.space.s6 };
	background: ${ theme.colors.card };
	border-bottom: 1px solid ${ theme.colors.border };

	a {
		display: flex;
		align-items: center;
		gap: 7px;
		min-height: 44px;
		padding: 10px ${ theme.space.s4 };
		color: ${ theme.colors.mutedFg };
		font-weight: 500;
		text-decoration: none;
		border-bottom: 2px solid transparent;
		margin-bottom: -1px;
		transition:
			color ${ theme.ease },
			border-color ${ theme.ease };
	}

	a:hover,
	a:focus {
		color: ${ theme.colors.primary };
		text-decoration: none;
		box-shadow: none;
		outline: none;
	}

	a:focus-visible {
		outline: 2px solid ${ theme.colors.accent };
		outline-offset: -4px;
	}

	a.active {
		color: ${ theme.colors.accent };
		border-bottom-color: ${ theme.colors.accent };
	}

	@media ( max-width: ${ theme.breakpoints.medium } ) {
		padding: 0 ${ theme.space.s4 };
	}
`;

const Main = styled.main`
	padding: ${ theme.space.s5 } ${ theme.space.s6 } ${ theme.space.s6 };

	@media ( max-width: ${ theme.breakpoints.medium } ) {
		padding: ${ theme.space.s4 };
	}
`;

export default App;
