import { useCallback, useState } from '@wordpress/element';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { stepJob } from '../api/fullsite';
import { jobKeys } from './useJob';
import useLeaveGuard from './useLeaveGuard';
import { __ } from '@wordpress/i18n';

/**
 * Drives a job that is too large for one request.
 *
 * The server owns the cursor; this only asks it to take another step and echoes
 * back the token it was given. That is deliberate — a client that owned a step
 * index could replay one, and a retry after a timeout is normal traffic here.
 *
 * Not a useQuery with a refetchInterval: this is a chain of mutations where each
 * one must finish before the next begins, and polling would overlap them.
 */
export const useSteppedJob = () => {
	const client = useQueryClient();
	const [ progress, setProgress ] = useState( null );
	const [ running, setRunning ] = useState( false );
	const [ jobId, setJobId ] = useState( '' );

	useLeaveGuard( running, jobId );

	const run = useCallback(
		async ( id ) => {
			setRunning( true );
			setJobId( id );

			let token = '';

			try {
				for (;;) {
					// eslint-disable-next-line no-await-in-loop -- steps are sequential by definition.
					const result = await stepJob( id, token );

					token = result.token;

					setProgress( result );

					if ( result.complete ) {
						client.invalidateQueries( {
							queryKey: jobKeys.history( 20 ),
						} );
						client.setQueryData(
							jobKeys.detail( id ),
							( previous ) => ( {
								...previous,
								...result,
							} )
						);

						return result;
					}
				}
			} catch ( error ) {
				toast.error(
					error.message ||
						__(
							'This stopped before it finished. Start it again to try once more.',
							'transtrix'
						)
				);

				throw error;
			} finally {
				setRunning( false );
			}
		},
		[ client ]
	);

	return { run, progress, running, reset: () => setProgress( null ) };
};
