import { useQuery } from '@tanstack/react-query';
import { fetchHistory } from '../api/jobs';
import { jobKeys } from './useJob';

export const useHistory = ( limit = 20 ) =>
	useQuery( {
		queryKey: jobKeys.history( limit ),
		queryFn: () => fetchHistory( limit ),
		select: ( data ) => data || [],
	} );
