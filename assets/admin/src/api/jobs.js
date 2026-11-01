import { request } from './client';

export const fetchJob = ( id ) =>
	request( `/jobs/${ encodeURIComponent( id ) }` );

export const cancelJob = ( id, { keepalive } = {} ) =>
	request( `/jobs/${ encodeURIComponent( id ) }/cancel`, {
		method: 'POST',
		keepalive,
	} );

export const deleteJob = ( id ) =>
	request( `/jobs/${ encodeURIComponent( id ) }`, { method: 'DELETE' } );

export const fetchHistory = ( limit = 20 ) =>
	request( '/history', { query: { limit } } );
