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
		grid-template-columns: minmax( 0, 1fr );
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
		return <FormSkeleton sections={ 5 } />;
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

				<Section
					title={ __( 'Sending and receiving', 'transtrix' ) }
					sub={ __(
						'How an export leaves this site, and whether another site may send to this one.',
						'transtrix'
					) }
				>
					<Card>
						<StorageGrid
							style={ {
								gridTemplateColumns:
									'minmax( 0, 300px ) minmax( 0, 220px )',
							} }
						>
							<Field
								label={ __( 'Send exports to', 'transtrix' ) }
								htmlFor="transtrix-send-default"
								hint={ __(
									'The choice each export leads with. Either one can still be picked every time.',
									'transtrix'
								) }
							>
								<Select
									id="transtrix-send-default"
									value={ form.send_default }
									onChange={ ( event ) =>
										set(
											'send_default',
											event.target.value
										)
									}
								>
									<option value="site">
										{ __(
											'Another site (recommended)',
											'transtrix'
										) }
									</option>
									<option value="file">
										{ __( 'A package file', 'transtrix' ) }
									</option>
								</Select>
							</Field>
							<Field
								label={ __(
									'Connection keys expire after',
									'transtrix'
								) }
								htmlFor="transtrix-key-life"
								hint={
									0 === form.key_lifetime_minutes
										? __(
												'The key keeps working until you cancel it on the Import screen. Anyone who gets hold of it can send to this site, and with automatic import change it, until then.',
												'transtrix'
										  )
										: __(
												'Until then a key works for any number of sends. Cancel it on the Import screen any time.',
												'transtrix'
										  )
								}
							>
								<Select
									id="transtrix-key-life"
									value={ form.key_lifetime_minutes }
									onChange={ ( event ) =>
										set(
											'key_lifetime_minutes',
											Number( event.target.value )
										)
									}
								>
									<option value="15">
										{ __( '15 minutes', 'transtrix' ) }
									</option>
									<option value="30">
										{ __( '30 minutes', 'transtrix' ) }
									</option>
									<option value="60">
										{ __( '1 hour', 'transtrix' ) }
									</option>
									<option value="480">
										{ __( '8 hours', 'transtrix' ) }
									</option>
									<option value="1440">
										{ __( '24 hours', 'transtrix' ) }
									</option>
									<option value="0">
										{ __( 'Never', 'transtrix' ) }
									</option>
								</Select>
							</Field>
						</StorageGrid>
					</Card>
					<OptionList style={ { marginTop: 16 } }>
						<OptionRow
							title={ __(
								'Let another site send to this one',
								'transtrix'
							) }
							description={ __(
								'Turning this off stops every connection key at once, including keys already created. Uploading a package still works.',
								'transtrix'
							) }
							checked={ !! form.allow_receive }
							onChange={ ( event ) =>
								set( 'allow_receive', event.target.checked )
							}
						/>
						<OptionRow
							title={ __(
								'Import what arrives automatically',
								'transtrix'
							) }
							description={ __(
								'On: content is added with the rule above for items already here, and an entire site replaces this one, as soon as it arrives. A connection key is then all it takes to change this site. Off: everything waits on the Import screen for you to review.',
								'transtrix'
							) }
							checked={ !! form.auto_import }
							disabled={ ! form.allow_receive }
							onChange={ ( event ) =>
								set( 'auto_import', event.target.checked )
							}
						/>
					</OptionList>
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
								send_default: form.send_default,
								key_lifetime_minutes: form.key_lifetime_minutes,
								allow_receive: form.allow_receive,
								auto_import: form.auto_import,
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
