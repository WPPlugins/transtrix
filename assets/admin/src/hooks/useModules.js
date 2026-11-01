import { useQuery } from '@tanstack/react-query';
import { fetchModules } from '../api/modules';

export const modulesKeys = {
	all: [ 'modules' ],
};

export const useModules = () =>
	useQuery( {
		queryKey: modulesKeys.all,
		queryFn: fetchModules,
		select: ( data ) => data || [],
	} );
