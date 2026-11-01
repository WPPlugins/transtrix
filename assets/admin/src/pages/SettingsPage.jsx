import { useEffect, useState } from '@wordpress/element';
import {
	Aside,
	Button,
	ButtonRow,
	Card,
	CopyRow,
	Field,
	FormSkeleton,
	Input,
	OptionList,
	OptionRow,
	Section,
	Select,
	Split,
} from '../components';
import styled from '@emotion/styled';
import theme from '../styles/theme';
import { useSaveSettings, useSettings } from '../hooks/useSettings';
import { __ } from '@wordpress/i18n';

const StorageGrid = styled.div`
	display: grid;
	grid-template-columns: minmax( 0, 220px ) minmax( 0, 1fr );
	gap: ${ theme.space.s5 };
	align-items: start;

	@media ( max-width: ${ theme.breakpoints.medium } ) {
		grid-template-columns: 1fr;
	}
`;

const SettingsPage = () => {
	const { data, isLoading } = useSettings();
	const save = useSaveSettings();
	const [ form, setForm ] = useState( null );

	useEffect( () => {
		if ( data && ! form ) {
			setForm( data );
		}
	}, [ data, form ] );

	if ( isLoading || ! form ) {
		return <FormSkeleton sections={ 4 } />;
	}

	const set = ( key, value ) =>
		setForm( ( current ) => ( { ...current, [ key ]: value } ) );

	return (
		<Split>
			<div>
				<Section
					title={ __( 'Defaults', 'transtrix' ) }
					sub={ __(
						'Starting values for every new export and import. Each one can override them.',
						'transtrix'
					) }
				>
					<Card>
						<Field
							label={ __(
								'If an item is already on this site',
								'transtrix'
							) }
							htmlFor="transtrix-conflict"
							hint={ __(
								'Keeping what is already here is the only choice that can’t overwrite someone’s work.',
								'transtrix'
							) }
							style={ { maxWidth: 460 } }
						>
							<Select
								id="transtrix-conflict"
								value={ form.default_conflict }
								onChange={ ( event ) =>
									set(
										'default_conflict',
										event.target.value
									)
								}
							>
								<option value="skip">
									{ __(
										'Keep what is already here (recommended)',
										'transtrix'
									) }
								</option>
								<option value="update">
									{ __(
										'Replace with the package version',
										'transtrix'
									) }
								</option>
								<option value="create-new">
									{ __(
										'Add everything as a copy',
										'transtrix'
									) }
								</option>
							</Select>
						</Field>
					</Card>
				</Section>

				<Section title={ __( 'Storage', 'transtrix' ) }>
					<Card>
						<StorageGrid>
							<Field
								label={ __(
									'Days you can undo an import',
									'transtrix'
								) }
								htmlFor="transtrix-keep"
								hint={ __(
									'After this many days, an import can no longer be undone.',
									'transtrix'
								) }
							>
								<Input
									id="transtrix-keep"
									type="number"
									min="1"
									max="365"
									value={ form.restore_retention_days }
									onChange={ ( event ) =>
										set(
											'restore_retention_days',
											Number( event.target.value )
										)
									}
								/>
							</Field>
							<Field
								label={ __( 'Package folder', 'transtrix' ) }
								hint={ __(
									'Packages can include unpublished content. Make sure visitors can’t browse this folder.',
									'transtrix'
								) }
							>
								<CopyRow value={ form.package_dir } />
							</Field>
							<Field
								label={ __(
									'Entire site packages to keep',
									'transtrix'
								) }
								htmlFor="transtrix-packages"
								hint={ __(
									'Older ones are deleted from this site once a day. Their reports stay in History.',
									'transtrix'
								) }
							>
								<Input
									id="transtrix-packages"
									type="number"
									min="1"
									max="50"
									value={ form.full_site_packages }
									onChange={ ( event ) =>
										set(
											'full_site_packages',
											Number( event.target.value )
										)
									}
								/>
							</Field>
						</StorageGrid>
					</Card>
				</Section>

				<Section title={ __( 'Access', 'transtrix' ) }>
					<Card>
						<Field
							label={ __(
								'Who can import and export',
								'transtrix'
							) }
							htmlFor="transtrix-cap"
							hint={ __(
								'Importing can create and change any content on this site. Only allow editors if you trust them with that.',
								'transtrix'
							) }
							style={ { maxWidth: 400 } }
						>
							<Select
								id="transtrix-cap"
								value={ form.capability }
								onChange={ ( event ) =>
									set( 'capability', event.target.value )
								}
							>
								<option value="manage_options">
									{ __( 'Administrators only', 'transtrix' ) }
								</option>
								<option value="edit_others_posts">
									{ __(
										'Editors and administrators',
										'transtrix'
									) }
								</option>
							</Select>
						</Field>
					</Card>
				</Section>

				<Section title={ __( 'On uninstall', 'transtrix' ) }>
					<OptionList>
						<OptionRow
							title={ __(
								'Delete packages, reports and undo data',
								'transtrix'
							) }
							description={ __(
								'Off by default, so deleting the plugin doesn’t delete your backups.',
								'transtrix'
							) }
							checked={ !! form.delete_on_uninstall }
							onChange={ ( event ) =>
								set(
									'delete_on_uninstall',
									event.target.checked
								)
							}
						/>
						<OptionRow
							locked
							title={ __(
								'Remove Transtrix IDs from content',
								'transtrix'
							) }
							description={ __(
								'Transtrix adds an ID to each item so it can recognise it on other sites. Without them, future imports can’t reliably find items that already exist.',
								'transtrix'
							) }
						/>
					</OptionList>
				</Section>

				<ButtonRow>
					<Button
						variant="primary"
						disabled={ save.isPending }
						onClick={ () =>
							save.mutate( {
								default_conflict: form.default_conflict,
								restore_retention_days:
									form.restore_retention_days,
								full_site_packages: form.full_site_packages,
								capability: form.capability,
								delete_on_uninstall: form.delete_on_uninstall,
							} )
						}
					>
						{ save.isPending
							? __( 'Saving…', 'transtrix' )
							: __( 'Save changes', 'transtrix' ) }
					</Button>
					<Button
						onClick={ () => setForm( data ) }
						disabled={ save.isPending }
					>
						{ __( 'Discard changes', 'transtrix' ) }
					</Button>
				</ButtonRow>
			</div>

			<Aside data-offset>
				<Card>
					<h3>{ __( 'WP-CLI', 'transtrix' ) }</h3>
					<div style={ { display: 'grid', gap: theme.space.s2 } }>
						<CopyRow value="wp transtrix export --module=wptravelengine" />
						<CopyRow value="wp transtrix import pkg.zip --dry-run" />
					</div>
					<p style={ { margin: '8px 0 0', fontSize: '12.5px' } }>
						{ __(
							'On very large sites, use WP-CLI. Browser requests can time out, even in small batches.',
							'transtrix'
						) }
					</p>
				</Card>
			</Aside>
		</Split>
	);
};

export default SettingsPage;
