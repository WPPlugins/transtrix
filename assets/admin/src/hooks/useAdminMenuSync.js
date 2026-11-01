import { useEffect } from '@wordpress/element';

/**
 * Keep the WordPress admin chrome in step with the in-app tab.
 *
 * The submenu links are hash fragments of one admin page, so WordPress only
 * marks the item and sets the browser title on the first page load. Switching
 * tabs never reloads, so both are updated here.
 *
 * @param {string} hash  Tab route ('/' for Export, '/import', …).
 * @param {string} label Tab label for the browser title.
 */
export const useAdminMenuSync = ( hash, label ) => {
	useEffect( () => {
		const items = document.querySelectorAll(
			'#toplevel_page_transtrix .wp-submenu li'
		);

		items.forEach( ( item ) => {
			const link = item.querySelector( 'a' );

			if ( ! link ) {
				return;
			}

			const fragment = link.getAttribute( 'href' ).split( '#' )[ 1 ];
			const active = '/' === hash ? ! fragment : fragment === hash;

			item.classList.toggle( 'current', active );
			link.classList.toggle( 'current', active );

			if ( active ) {
				link.setAttribute( 'aria-current', 'page' );
			} else {
				link.removeAttribute( 'aria-current' );
			}
		} );

		// WordPress titles admin screens "Page ‹ Site — WordPress".
		const [ , ...rest ] = document.title.split( ' ‹ ' );

		if ( rest.length ) {
			document.title = [ label, ...rest ].join( ' ‹ ' );
		}
	}, [ hash, label ] );
};
