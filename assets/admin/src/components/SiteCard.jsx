import { __, sprintf } from '@wordpress/i18n';
import Card from './Card';
import DefinitionList from './DefinitionList';
import { config_ } from '../api/client';
import { formatBytes } from '../helpers';

const SiteCard = () => (
	<Card>
		<h3>{ __( 'This site', 'transtrix' ) }</h3>
		<DefinitionList
			items={ [
				[
					__( 'Site', 'transtrix' ),
					<code key="site">
						{ ( config_.homeUrl || '' )
							.replace( /^https?:\/\//, '' )
							.replace( /\/$/, '' ) }
					</code>,
				],
				[
					__( 'WordPress', 'transtrix' ),
					<code key="wp">{ config_.wpVersion }</code>,
				],
				[
					__( 'PHP', 'transtrix' ),
					<code key="php">{ config_.phpVersion }</code>,
				],
				[
					__( 'Max upload size', 'transtrix' ),
					<code key="upload">
						{ formatBytes( config_.maxUpload ) }
					</code>,
				],
				[
					__( 'Max execution time', 'transtrix' ),
					<code key="time">
						{ config_.maxExecution
							? sprintf(
									/* translators: %d: number of seconds. */
									__( '%ds', 'transtrix' ),
									config_.maxExecution
							  )
							: __( 'No limit', 'transtrix' ) }
					</code>,
				],
			] }
		/>
	</Card>
);

export default SiteCard;
