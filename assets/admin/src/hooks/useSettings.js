import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { fetchSettings, saveSettings } from '../api/settings';
import { __ } from '@wordpress/i18n';

export const settingsKeys = {
	all: [ 'settings' ],
};

export const useSettings = () =>
	useQuery( {
		queryKey: settingsKeys.all,
		queryFn: fetchSettings,
	} );

export const useSaveSettings = () => {
	const client = useQueryClient();

	return useMutation( {
		mutationFn: saveSettings,
		onSuccess: ( data ) => {
			toast.success( __( 'Settings saved.', 'transtrix' ) );
			client.setQueryData( settingsKeys.all, data );
		},
		onError: ( error ) => toast.error( error.message ),
	} );
};
