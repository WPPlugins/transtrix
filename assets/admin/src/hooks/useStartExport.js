import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { startExport } from '../api/packages';
import { jobKeys } from './useJob';

export const useStartExport = () => {
	const client = useQueryClient();

	return useMutation( {
		mutationFn: startExport,
		// No success toast: the build modal reports the result in place, and two
		// notices for one action read as two things having happened.
		onSuccess: ( job ) => {
			client.invalidateQueries( { queryKey: jobKeys.history( 20 ) } );
			client.setQueryData( jobKeys.detail( job.id ), job );
		},
		onError: ( error ) => toast.error( error.message ),
	} );
};
