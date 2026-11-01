/**
 * Webpack entry. Mounts the app into the page Admin_Page renders.
 */
import { createRoot } from '@wordpress/element';
import App from './App';

const mount = () => {
	const el = document.getElementById( 'transtrix-app' );

	if ( ! el ) {
		return;
	}

	createRoot( el ).render( <App /> );
};

if ( 'loading' === document.readyState ) {
	document.addEventListener( 'DOMContentLoaded', mount );
} else {
	mount();
}
