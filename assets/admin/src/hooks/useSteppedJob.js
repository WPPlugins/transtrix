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
const STALL_LIMIT = 3;
const RETRY_LIMIT = 5;

const wait = ( ms ) => new Promise( ( resolve ) => setTimeout( resolve, ms ) );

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
			let failures = 0;
			let stalls = 0;

			try {
				for (;;) {
					let result;

					try {
						// eslint-disable-next-line no-await-in-loop -- steps are sequential by definition.
						result = await stepJob( id, token );
					} catch ( error ) {
						// No answer or a 5xx is worth another go, and the
						// server's step lock makes asking twice safe.
						const transient =
							! error.status ||
							429 === error.status ||
							error.status >= 500;

						if ( ! transient || ++failures > RETRY_LIMIT ) {
							throw error;
						}

						// eslint-disable-next-line no-await-in-loop -- the pause is the point.
						await wait( 1000 * 2 ** failures );
						continue;
					}

					failures = 0;
					token = result.token;

					setProgress( result );

					// Another request still has this step, or died holding it.
					if ( result.busy && ! result.complete ) {
						// eslint-disable-next-line no-await-in-loop -- the pause is the point.
						await wait( 3000 );
						continue;
					}

					// A send whose connection dropped: the server kept its place.
					// Wait and ask again; after three in a row, hand the choice
					// to the user with the job still resumable.
					if ( result.detail?.stalled ) {
						// Counted here, so resuming gets all its tries again.
						if ( ++stalls >= STALL_LIMIT ) {
							const stalled = new Error( result.detail.message );
							stalled.stalled = true;
							throw stalled;
						}

						// eslint-disable-next-line no-await-in-loop -- the pause is the point.
						await wait( 2000 * stalls );
					} else {
						stalls = 0;
					}

					// "Complete" only means no step is left: a job that failed or
					// was stopped answers it too.
					if ( result.complete && 'complete' !== result.status ) {
						throw new Error(
							'cancelled' === result.status
								? __( 'This was stopped.', 'transtrix' )
								: ( result.failures || [] ).slice( -1 )[ 0 ]
										?.reason
						);
					}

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
				// The modal that started a send shows why it stopped and offers to resume.
				if ( error.stalled ) {
					throw error;
				}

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
