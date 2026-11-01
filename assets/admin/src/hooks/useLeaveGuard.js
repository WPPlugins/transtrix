import { useEffect } from '@wordpress/element';
import { cancelJob } from '../api/jobs';

/**
 * Ask before the tab closes or reloads while a job is running, and stop the
 * job if the person leaves anyway.
 *
 * Browsers show their own wording ("Leave site? Changes may not be saved");
 * a custom message is ignored, so none is set.
 *
 * Jobs are driven by requests from the open page, so leaving cancels the
 * job. keepalive lets the request outlive the page.
 *
 * @param {boolean} active Whether a job is running.
 * @param {string}  jobId  The running job, once known.
 */
const useLeaveGuard = ( active, jobId ) => {
	useEffect( () => {
		if ( ! active ) {
			return undefined;
		}

		const onLeave = ( event ) => {
			event.preventDefault();
			// Older Chrome and Safari need returnValue set.
			event.returnValue = '';
		};

		const onHide = () => {
			if ( jobId ) {
				cancelJob( jobId, { keepalive: true } ).catch( () => {} );
			}
		};

		window.addEventListener( 'beforeunload', onLeave );
		window.addEventListener( 'pagehide', onHide );

		return () => {
			window.removeEventListener( 'beforeunload', onLeave );
			window.removeEventListener( 'pagehide', onHide );
		};
	}, [ active, jobId ] );
};

export default useLeaveGuard;
