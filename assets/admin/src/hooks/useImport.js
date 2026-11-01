import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import {
	dryRunPackage,
	rollbackPackage,
	runPackage,
	uploadPackage,
} from '../api/packages';
import { jobKeys, useRunningJob } from './useJob';
import { __ } from '@wordpress/i18n';
import { useState } from '@wordpress/element';

// Upload, dry run and run report into the import modal, not a toast.
export const useUploadPackage = () => {
	const client = useQueryClient();
	const [ sent, setSent ] = useState( 0 );
	const mutation = useMutation( {
		mutationFn: ( file ) => {
			setSent( 0 );
			return uploadPackage( file, setSent );
		},
		// The upload gets its own History row.
		onSuccess: () =>
			client.invalidateQueries( { queryKey: jobKeys.history( 20 ) } ),
	} );

	return { ...mutation, sent };
};

export const useDryRun = () =>
	useMutation( {
		mutationFn: ( { packageId, ...body } ) =>
			dryRunPackage( packageId, body ),
	} );

export const useRunImport = () => {
	const client = useQueryClient();

	return useMutation( {
		mutationFn: ( { packageId, ...body } ) => runPackage( packageId, body ),
		onSuccess: ( job ) => {
			client.invalidateQueries( { queryKey: jobKeys.history( 20 ) } );
			client.setQueryData( jobKeys.detail( job.id ), job );
		},
	} );
};

export const useRollback = () => {
	const client = useQueryClient();

	return useMutation( {
		mutationFn: ( { packageId, jobId } ) =>
			rollbackPackage( packageId, jobId ),
		onSuccess: () => {
			toast.success( __( 'Import undone.', 'transtrix' ) );
			client.invalidateQueries( { queryKey: jobKeys.history( 20 ) } );
		},
		onError: ( error ) => toast.error( error.message ),
	} );
};

/**
 * The pass a running import is on, as the server records it.
 *
 * @param {string}  packageId Package being imported.
 * @param {boolean} running   Whether the run request is in flight.
 * @return {string} Phase slug, or '' before the server reports one.
 */
export const useImportPhase = ( packageId, running ) =>
	useRunningJob(
		( record ) =>
			'import' === record.type && packageId === record.package_id,
		`import-${ packageId }`,
		Boolean( running && packageId )
	)?.phase || '';
