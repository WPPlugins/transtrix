import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { startFullExport, restorePackage } from '../api/fullsite';
import { jobKeys } from './useJob';
import { __ } from '@wordpress/i18n';

/**
 * Starts a whole-site export. Starting only plans the work and returns a job —
 * the package is built by the step loop that follows.
 */
export const useStartFullExport = () => {
	const client = useQueryClient();

	return useMutation( {
		mutationFn: startFullExport,
		onSuccess: ( job ) => {
			client.setQueryData( jobKeys.detail( job.id ), job );
			client.invalidateQueries( { queryKey: jobKeys.history( 20 ) } );
		},
		onError: ( error ) => toast.error( error.message ),
	} );
};

/**
 * Starts a whole-site restore. Same shape: this plans and checks, the steps do
 * the work, and nothing is written until they run.
 */
export const useStartRestore = () => {
	const client = useQueryClient();

	return useMutation( {
		mutationFn: ( { packageId, layers } ) =>
			restorePackage( packageId, { layers } ),
		onSuccess: ( job ) => {
			toast.success(
				__(
					'Restore started. Keep this tab open until it finishes.',
					'transtrix'
				)
			);
			client.setQueryData( jobKeys.detail( job.id ), job );
			client.invalidateQueries( { queryKey: jobKeys.history( 20 ) } );
		},
		onError: ( error ) => toast.error( error.message ),
	} );
};
