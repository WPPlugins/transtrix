import { useMutation } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { preflightPackage } from '../api/fullsite';

/**
 * What this site says about a whole-site archive before anything is written.
 *
 * The selective mode's promise, kept for the mode that has no dry run: you find
 * out what will happen while it is still free to change your mind.
 */
export const usePreflight = () =>
	useMutation( {
		mutationFn: preflightPackage,
		onError: ( error ) => toast.error( error.message ),
	} );
