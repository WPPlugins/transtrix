import { __ } from '@wordpress/i18n';
import { request, config_ } from './client';

export const startExport = ( body ) =>
	request( '/export', { method: 'POST', body } );

export const downloadUrl = ( packageId ) => {
	const base = `${ config_.restUrl.replace(
		/\/$/,
		''
	) }/export/${ packageId }/download`;

	return `${ base }${ base.includes( '?' ) ? '&' : '?' }_wpnonce=${
		config_.restNonce
	}`;
};

const MB = 1024 * 1024;

/**
 * The same file always gets the same upload id, so picking it again after a
 * dropped connection or a reload continues the part already on the server.
 *
 * @param {File} file The package.
 * @return {string} 32 hex characters.
 */
/* eslint-disable no-bitwise -- FNV-1a hash: the bit operations are the algorithm. */
const uploadIdFor = ( file ) => {
	const key = `${ file.name }|${ file.size }|${ file.lastModified }`;

	return [ 1, 2, 3, 4 ]
		.map( ( seed ) => {
			let hash = 0x811c9dc5 ^ seed;

			for ( let i = 0; i < key.length; i++ ) {
				hash = Math.imul( hash ^ key.charCodeAt( i ), 0x01000193 );
			}

			return ( hash >>> 0 ).toString( 16 ).padStart( 8, '0' );
		} )
		.join( '' );
};
/* eslint-enable no-bitwise */

const MIN_CHUNK = 256 * 1024;
const PIECE_TIMEOUT = 120000;

const wait = ( ms ) => new Promise( ( resolve ) => setTimeout( resolve, ms ) );

/**
 * Send a package in pieces, each under the server's upload limit, so a
 * multi-gigabyte whole-site backup gets through a 2 MB-limit host too.
 *
 * A dropped piece is retried; if the server already holds part of the file
 * it says how much, and sending carries on from there.
 *
 * @param {File}     file       The package.
 * @param {Function} onProgress Called with bytes sent so far.
 */
export const uploadPackage = async ( file, onProgress = () => {} ) => {
	const limit = Number( config_.maxUpload || 2 * MB );
	const maxChunk = Number( config_.maxChunk || 8 * MB );
	// Under PHP's limit, less room for the form fields, and never above the
	// server's chunk cap: a proxy can refuse bodies PHP would accept.
	let size = Math.max( MB, Math.min( limit - MB, maxChunk ) );
	const uploadId = uploadIdFor( file );

	let offset = 0;
	let failures = 0;

	for (;;) {
		const formData = new FormData();

		formData.append( 'chunk', file.slice( offset, offset + size ) );
		formData.append( 'upload_id', uploadId );
		formData.append( 'offset', String( offset ) );
		formData.append( 'total', String( file.size ) );
		formData.append( 'name', file.name );

		try {
			const result = await request( '/import/upload-chunk', {
				method: 'POST',
				formData,
				timeout: PIECE_TIMEOUT,
			} );

			failures = 0;

			if ( undefined === result?.received ) {
				onProgress( file.size );
				return result;
			}

			offset = result.received;
			onProgress( offset );
		} catch ( error ) {
			const received = error.payload?.data?.received;

			if (
				'transtrix_upload_out_of_order' === error.code &&
				Number.isInteger( received ) &&
				received !== offset &&
				received < file.size
			) {
				offset = received;
				onProgress( offset );
				continue;
			}

			// A proxy in front of the site refused the body: send a smaller
			// piece from the same offset. This is not a failed attempt.
			if ( 413 === error.status && size > MIN_CHUNK ) {
				size = Math.max( MIN_CHUNK, Math.floor( size / 2 ) );
				continue;
			}

			// No status means the request never got an answer; 5xx is a
			// server hiccup. Both are worth another go. Anything else is final.
			const transient = ! error.status || error.status >= 500;

			if ( ! transient || ++failures > 5 ) {
				throw error;
			}

			// A stalled piece is often one the proxy is choking on.
			if ( ! error.status ) {
				size = Math.max( MIN_CHUNK, Math.floor( size / 2 ) );
			}

			await wait( 1000 * 2 ** failures );
		}
	}
};

export const dryRunPackage = ( packageId, body ) =>
	request( `/import/${ packageId }/dry-run`, { method: 'POST', body } );

/**
 * Import a stored package and resolve with the finished job.
 *
 * The server imports in short steps, each well inside any host's time
 * limit, and this asks for the next one until the import ends.
 *
 * @param {string} packageId Stored package.
 * @param {Object} body      Conflict strategy and options.
 */
export const runPackage = async ( packageId, body ) => {
	const job = await request( `/import/${ packageId }/run`, {
		method: 'POST',
		body,
	} );

	let token = '';
	let failures = 0;

	for (;;) {
		let step;

		try {
			step = await request( `/import/${ packageId }/step`, {
				method: 'POST',
				body: { job_id: job.id, token },
			} );
		} catch ( error ) {
			// As for the upload: no answer or a 5xx is worth another go, and
			// the server's step lock makes asking twice safe.
			const transient = ! error.status || error.status >= 500;

			if ( ! transient || ++failures > 5 ) {
				throw error;
			}

			await wait( 1000 * 2 ** failures );
			continue;
		}

		failures = 0;
		token = step.token;

		if ( ! step.complete ) {
			continue;
		}

		if ( 'complete' === step.status ) {
			return step;
		}

		throw new Error(
			'cancelled' === step.status
				? __(
						'The import stopped because its page was closed. Nothing it added was kept.',
						'transtrix'
				  )
				: ( step.failures || [] ).slice( -1 )[ 0 ]?.reason ||
				  __( 'The import stopped before it finished.', 'transtrix' )
		);
	}
};

export const rollbackPackage = ( packageId, jobId ) =>
	request( `/import/${ packageId }/rollback`, {
		method: 'POST',
		body: { job_id: jobId },
	} );
