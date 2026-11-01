import { request } from './client';

export const fetchEstimate = ( fresh = false ) =>
	request( '/export/full/estimate', {
		query: { fresh: fresh ? '1' : undefined },
	} );

export const startFullExport = ( body ) =>
	request( '/export/full', { method: 'POST', body } );

export const stepJob = ( jobId, token ) =>
	request( `/jobs/${ jobId }/step`, { method: 'POST', body: { token } } );

export const preflightPackage = ( packageId ) =>
	request( `/import/${ packageId }/preflight`, { method: 'POST' } );

export const restorePackage = ( packageId, body ) =>
	request( `/import/${ packageId }/restore`, { method: 'POST', body } );
