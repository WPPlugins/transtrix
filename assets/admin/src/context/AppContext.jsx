/**
 * Read-only app config. No server state, no transient UI state.
 */
import { createContext, useContext, useMemo } from '@wordpress/element';
import theme from '../styles/theme';

const AppContext = createContext( null );

export const AppProvider = ( { children } ) => {
	const value = useMemo( () => {
		const config = window.transtrix || {};

		return {
			colors: theme.colors,
			status: theme.status,
			slug: config.slug || 'transtrix',
			textDomain: config.textDomain || 'transtrix',
			adminUrl: config.adminUrl || '',
		};
	}, [] );

	return (
		<AppContext.Provider value={ value }>{ children }</AppContext.Provider>
	);
};

export const useAppContext = () => {
	const context = useContext( AppContext );

	if ( ! context ) {
		throw new Error( 'useAppContext must be used inside AppProvider' );
	}

	return context;
};

export default AppProvider;
