import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { cancelKey, createKey, fetchReceive } from '../api/transfer';

export const receiveKeys = {
	all: [ 'receive' ],
};

/**
 * What the receiving row shows: the key, what is arriving, what has arrived.
 *
 * Polled only while a key is live, because that is the only time another site
 * can change the answer.
 */
export const useReceive = () =>
	useQuery( {
		queryKey: receiveKeys.all,
		queryFn: fetchReceive,
		refetchInterval: ( query ) =>
			query?.state?.data?.key ? 3000 : false,
	} );

export const useCreateKey = () => {
	const client = useQueryClient();

	return useMutation( {
		mutationFn: createKey,
		onSuccess: () =>
			client.invalidateQueries( { queryKey: receiveKeys.all } ),
		onError: ( error ) => toast.error( error.message ),
	} );
};

export const useCancelKey = () => {
	const client = useQueryClient();

	return useMutation( {
		mutationFn: cancelKey,
		onSuccess: () =>
			client.invalidateQueries( { queryKey: receiveKeys.all } ),
		onError: ( error ) => toast.error( error.message ),
	} );
};
