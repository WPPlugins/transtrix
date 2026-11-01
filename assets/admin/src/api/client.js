/**
 * The only module that reads window.transtrix.
 */
import { __ } from '@wordpress/i18n';

const config = window.transtrix || { restUrl: '', restNonce: '' };

/**
 * What to say when the server sends no message of its own.
 *
 * A status code is not an error message. 403 in particular is routine here —
 * builds take minutes, and a nonce goes stale in a tab left open — so it gets
 * the recovery step rather than the number.
 *
 * @param {number} status HTTP status code.
 */
const fallbackMessage = ( status ) => {
	if ( 403 === status || 401 === status ) {
		return __(
			'Your session expired. Reload the page and try again.',
			'transtrix'
		);
	}

	if ( 413 === status ) {
		return __(
			'That file is larger than this server accepts.',
			'transtrix'
		);
	}

	if ( status >= 500 ) {
		return __(
			'The server did not finish this request. Nothing on your site was changed — try again.',
			'transtrix'
		);
	}

	return __(
		'Could not reach the server. Check your connection and try again.',
		'transtrix'
	);
};

class ApiError extends Error {
	constructor( message, status, payload ) {
		super( message );
		this.name = 'ApiError';
		this.status = status;
		this.code = payload && payload.code ? payload.code : '';
		this.payload = payload;
	}
}

const buildUrl = ( path, query ) => {
	const base = `${ config.restUrl.replace( /\/$/, '' ) }${
		path.startsWith( '/' ) ? path : `/${ path }`
	}`;

	if ( ! query ) {
		return base;
	}

	const usable = Object.fromEntries(
		Object.entries( query ).filter(
			( [ , value ] ) =>
				value !== undefined && value !== '' && value !== null
		)
	);
	const qs = new URLSearchParams( usable ).toString();

	return qs ? `${ base }?${ qs }` : base;
};

const parse = async ( response ) => {
	const text = await response.text();

	if ( ! text ) {
		return null;
	}

	try {
		return JSON.parse( text );
	} catch ( e ) {
		return text;
	}
};

export const request = async (
	path,
	{ method = 'GET', body, query, formData, keepalive } = {}
) => {
	const headers = { 'X-WP-Nonce': config.restNonce };

	if ( ! formData ) {
		headers[ 'Content-Type' ] = 'application/json';
	}

	const response = await fetch( buildUrl( path, query ), {
		method,
		headers,
		body:
			formData ||
			( body !== undefined ? JSON.stringify( body ) : undefined ),
		credentials: 'same-origin',
		keepalive,
	} );

	const payload = await parse( response );

	if ( ! response.ok ) {
		// A PHP fatal comes back as WordPress's critical-error page in HTML,
		// which says nothing a person here can act on.
		const fatal =
			payload &&
			typeof payload === 'object' &&
			'internal_server_error' === payload.code;
		const message =
			( fatal &&
				__(
					'The server hit an error and stopped. Try again. If it happens again, the site’s PHP error log shows the cause.',
					'transtrix'
				) ) ||
			( payload && typeof payload === 'object' && payload.message ) ||
			fallbackMessage( response.status );

		throw new ApiError( message, response.status, payload );
	}

	return payload;
};

export const config_ = config;
export { ApiError };
