import {
	Aside,
	Card,
	EmptyState,
	Grid,
	ModuleCardSkeleton,
	Notice,
	Section,
	SiteCard,
	Split,
} from '../components';
import { ModeBar, ModuleCard } from '../features/export';
import { useModules } from '../hooks/useModules';
import { __, _n, sprintf } from '@wordpress/i18n';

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
										_n(
											'%d module found on this site',
											'%d modules found on this site',
											available.length,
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
					<SiteCard />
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
