import { request } from './client';

export const fetchSettings = () => request( '/settings' );

export const saveSettings = ( body ) =>
	request( '/settings', { method: 'POST', body } );
