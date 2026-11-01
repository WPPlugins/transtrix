import { Link } from 'react-router-dom';
import { EmptyState } from '../components';
import { __ } from '@wordpress/i18n';

const NotFoundPage = () => (
	<EmptyState
		title={ __( 'Nothing here', 'transtrix' ) }
		description={ __( 'This page doesn’t exist.', 'transtrix' ) }
		action={ <Link to="/">{ __( 'Back to export', 'transtrix' ) }</Link> }
	/>
);

export default NotFoundPage;
