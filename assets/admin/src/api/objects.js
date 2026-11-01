import { request } from './client';

export const fetchObjects = ( query ) => request( '/objects', { query } );
