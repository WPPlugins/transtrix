import { request } from './client';

export const connectSite = ( body ) =>
	request( '/send/connect', { method: 'POST', body } );

export const startSend = ( body ) =>
	request( '/send', { method: 'POST', body } );

export const fetchReceive = () => request( '/receive' );

export const createKey = () => request( '/receive/key', { method: 'POST' } );

export const cancelKey = () => request( '/receive/key', { method: 'DELETE' } );
