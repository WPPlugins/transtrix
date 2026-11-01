import { useQuery } from '@tanstack/react-query';
import { fetchHistory, fetchJob } from '../api/jobs';
import useLeaveGuard from './useLeaveGuard';

export const jobKeys = {
	detail: ( id ) => [ 'job', id ],
	history: ( limit ) => [ 'history', { limit } ],
};

const TERMINAL = [ 'complete', 'failed', 'cancelled', 'rolled-back' ];

export const isTerminal = ( status ) => TERMINAL.includes( status );

/**
 * Poll a job until it reaches a terminal status.
 *
 * The interval is what makes the progress bar real: it reflects job state the
 * server reports, never a scripted animation.
 * @param {string} id
 */
export const useJob = ( id ) =>
	useQuery( {
		queryKey: jobKeys.detail( id ),
		queryFn: () => fetchJob( id ),
		enabled: Boolean( id ),
		refetchInterval: ( query ) =>
			isTerminal( query?.state?.data?.status ) ? false : 1500,
	} );

/**
 * The record of a job while its start request is still in flight.
 *
 * Export and import answer only when they end, so their job id is unknown
 * until then. The engine writes progress onto the record as it goes; this
 * finds the running record in History and polls it.
 *
 * @param {Function} match   Picks the record out of History.
 * @param {string}   key     Cache key for this watch.
 * @param {boolean}  running Whether the start request is in flight.
 * @return {Object|undefined} The running job record, once the server has one.
 */
export const useRunningJob = ( match, key, running ) => {
	const { data } = useQuery( {
		queryKey: [ 'running-job', key ],
		queryFn: () => fetchHistory( 5 ),
		enabled: running,
		refetchInterval: 1000,
		gcTime: 0,
	} );

	const record =
		running && data
			? data.find(
					( item ) => 'running' === item.status && match( item )
			  )
			: undefined;

	useLeaveGuard( running, record?.id );

	return record;
};
