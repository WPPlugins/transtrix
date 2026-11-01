import {
	Aside,
	Card,
	DefinitionList,
	EmptyState,
	Grid,
	ModuleCardSkeleton,
	Notice,
	Section,
	Split,
} from '../components';
import { ModeBar, ModuleCard } from '../features/export';
import { useModules } from '../hooks/useModules';
import { config_ } from '../api/client';
import { formatBytes } from '../helpers';
import { __, sprintf } from '@wordpress/i18n';

const ExportPage = () => {
	const { data: modules = [], isLoading, error } = useModules();

	if ( error ) {
		return (
			<Notice tone="danger">
				<p>
					<strong>
						{ __( 'Could not load your modules.', 'transtrix' ) }
					</strong>
				</p>
				<p>{ error.message }</p>
			</Notice>
		);
	}

	const available = modules.filter( ( item ) => item.available );
	const inactive = modules.filter( ( item ) => ! item.available );

	return (
		<>
			<ModeBar active="/" />

			<Split>
				<div>
					<Section
						title={ __( 'Detected modules', 'transtrix' ) }
						sub={
							isLoading
								? __( 'Scanning this site…', 'transtrix' )
								: sprintf(
										/* translators: %d: number of modules found. */
										__(
											'%d modules found on this site',
											'transtrix'
										),
										available.length
								  )
						}
					>
						{ isLoading && (
							<Grid>
								<ModuleCardSkeleton />
							</Grid>
						) }
						{ ! isLoading &&
							( available.length ? (
								<Grid>
									{ available.map( ( item ) => (
										<ModuleCard
											key={ item.id }
											module={ item }
										/>
									) ) }
								</Grid>
							) : (
								<EmptyState
									title={ __(
										'No modules found',
										'transtrix'
									) }
									description={ __(
										'Activate a supported plugin, or export your WordPress content.',
										'transtrix'
									) }
								/>
							) ) }
					</Section>

					{ ! isLoading && !! inactive.length && (
						<Section
							title={ __( 'Not available here', 'transtrix' ) }
							sub={ __(
								'These need their plugin active before they can export anything.',
								'transtrix'
							) }
						>
							<Grid>
								{ inactive.map( ( item ) => (
									<ModuleCard
										key={ item.id }
										module={ item }
									/>
								) ) }
							</Grid>
						</Section>
					) }
				</div>

				<Aside data-offset>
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
									<code key="php">
										{ config_.phpVersion }
									</code>,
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
					<Card>
						<h3>
							{ __( 'What travels automatically', 'transtrix' ) }
						</h3>
						<ul data-ticks>
							<li>
								{ __(
									'Categories and tags used by the selected content',
									'transtrix'
								) }
							</li>
							<li>
								{ __(
									'Featured images and gallery attachments',
									'transtrix'
								) }
							</li>
							<li>
								{ __(
									'Links between the items you selected',
									'transtrix'
								) }
							</li>
						</ul>
					</Card>
				</Aside>
			</Split>
		</>
	);
};

export default ExportPage;
