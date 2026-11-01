import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { fetchObjects } from '../api/objects';

export const objectKeys = {
	page: ( query ) => [ 'objects', query ],
};

/**
 * One page of a type's items. Paging keeps the previous page on screen so the
 * picker does not collapse to a spinner on every click.
 * @param {Object}  query
 * @param {boolean} enabled
 */
export const useObjects = ( query, enabled = true ) =>
	useQuery( {
		queryKey: objectKeys.page( query ),
		queryFn: () => fetchObjects( query ),
		enabled,
		placeholderData: keepPreviousData,
		select: ( data ) => ( {
			rows: data?.rows || [],
			total: Number( data?.total || 0 ),
		} ),
	} );
