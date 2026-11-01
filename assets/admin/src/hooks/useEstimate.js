import { useMutation } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { fetchEstimate } from '../api/fullsite';

/**
 * Measures what each layer would weigh — only when asked.
 *
 * Deliberately a mutation rather than a query, because it must never run on
 * its own. Measuring walks every file under uploads, themes and plugins, and on
 * a real site that is tens of thousands of stat calls; doing it just because
 * someone switched to this screen makes the screen feel broken. The number is
 * also not needed to make the choice — the layers are the choice, and the true
 * size is reported once the archive exists.
 */
export const useEstimate = () =>
	useMutation( {
		mutationFn: ( fresh = true ) => fetchEstimate( fresh ),
		onError: ( error ) => toast.error( error.message ),
	} );
