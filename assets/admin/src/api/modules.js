import { request } from './client';

export const fetchModules = () => request( '/modules' );
