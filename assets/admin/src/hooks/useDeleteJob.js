import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { __, _n, sprintf } from '@wordpress/i18n';
import { cancelJob, deleteJob } from '../api/jobs';

export const useDeleteJob = ( { onSuccess } = {} ) => {
	const queryClient = useQueryClient();

	return useMutation( {
		mutationFn: ( job ) => deleteJob( job.id ),
		onSuccess: ( data, job ) => {
			queryClient.invalidateQueries( { queryKey: [ 'history' ] } );
			toast.success(
				'import' === job.type
					? __( 'Import deleted.', 'transtrix' )
					: __( 'Export deleted.', 'transtrix' )
			);
			onSuccess?.();
		},
		onError: ( error ) => toast.error( error.message ),
	} );
};

/**
 * Delete several finished jobs, one request each. Keeps going past a failure
 * so one stuck record does not block the rest.
 *
 * @param {Object}   root0
 * @param {Function} root0.onSuccess Called once every request has settled.
 */
export const useDeleteJobs = ( { onSuccess } = {} ) => {
	const queryClient = useQueryClient();

	return useMutation( {
		mutationFn: async ( jobs ) => {
			let failed = 0;

			for ( const job of jobs ) {
				try {
					await deleteJob( job.id );
				} catch ( error ) {
					failed++;
				}
			}

			return failed;
		},
		onSuccess: ( failed, jobs ) => {
			queryClient.invalidateQueries( { queryKey: [ 'history' ] } );

			if ( failed ) {
				toast.error(
					sprintf(
						// translators: 1: items not deleted, 2: items selected.
						__( '%1$d of %2$d could not be deleted.', 'transtrix' ),
						failed,
						jobs.length
					)
				);
			} else {
				toast.success(
					sprintf(
						// translators: %d: number of items deleted.
						_n(
							'%d item deleted.',
							'%d items deleted.',
							jobs.length,
							'transtrix'
						),
						jobs.length
					)
				);
			}

			onSuccess?.();
		},
	} );
};

/**
 * Stop a run nothing is driving any more, so it can be deleted. The server
 * throws away anything it had prepared on its next History read.
 *
 * @param {Object}   root0
 * @param {Function} root0.onSuccess Called once it has stopped.
 */
export const useCancelJob = ( { onSuccess } = {} ) => {
	const queryClient = useQueryClient();

	return useMutation( {
		mutationFn: ( job ) => cancelJob( job.id ),
		onSuccess: () => {
			queryClient.invalidateQueries( { queryKey: [ 'history' ] } );
			toast.success(
				__( 'Stopped. You can delete it now.', 'transtrix' )
			);
			onSuccess?.();
		},
		onError: ( error ) => toast.error( error.message ),
	} );
};
