import { useLocation } from 'react-router-dom';
import { useModules } from './useModules';
import { __ } from '@wordpress/i18n';

const ROOTS = {
	'': { label: __( 'Export', 'transtrix' ), to: '/' },
	'whole-site': { label: __( 'Export', 'transtrix' ), to: '/' },
	export: { label: __( 'Export', 'transtrix' ), to: '/' },
	import: { label: __( 'Import', 'transtrix' ), to: '/import' },
	history: { label: __( 'History', 'transtrix' ), to: '/history' },
	settings: {
		label: __( 'Settings', 'transtrix' ),
		to: '/settings',
	},
};

/**
 * Breadcrumbs for the title bar, read off the route.
 *
 * Only the export branch goes two deep, so the second crumb is named here
 * rather than every page having to declare its own trail.
 */
export const useCrumbs = () => {
	const { pathname } = useLocation();
	// section decides the early return, and child is split off with it.
	// eslint-disable-next-line @wordpress/no-unused-vars-before-return
	const [ section, child ] = pathname.replace( /^\//, '' ).split( '/' );
	const { data: modules = [] } = useModules();
	const root = ROOTS[ section ];

	if ( ! root ) {
		return [];
	}

	const crumbs = [ { label: root.label, to: root.to } ];

	if ( 'whole-site' === section ) {
		crumbs.push( { label: __( 'Entire site', 'transtrix' ) } );
	}

	if ( 'export' === section && child ) {
		const item = modules.find( ( candidate ) => candidate.id === child );

		crumbs.push( { label: item ? item.label : child } );
	}

	return crumbs;
};

export default useCrumbs;
