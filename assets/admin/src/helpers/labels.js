/**
 * Every user-facing name for a domain concept lives here.
 *
 * Two screens used to keep their own copy of the backup-section labels and
 * drifted apart; raw slugs (`future`, `created`) reached the UI in three more
 * places. Anything a user reads as the name of a thing belongs in this file so
 * there is one place to change it. See docs/GLOSSARY.md for the vocabulary.
 */
import { __ } from '@wordpress/i18n';
import { humanizeSlug } from './humanize';

/**
 * What a whole-site package is made of. Fixed — the screen does not wait to
 * learn them, so measuring can fill the sizes in as each one is counted.
 */
export const SECTIONS = [
	{
		id: 'database',
		label: __( 'Database', 'transtrix' ),
		description: __(
			'All content and settings. Temporary data and spam are left out.',
			'transtrix'
		),
	},
	{
		id: 'uploads',
		label: __( 'Media uploads', 'transtrix' ),
		description: __( 'Everything in the uploads folder.', 'transtrix' ),
	},
	{
		id: 'themes',
		label: __( 'Themes', 'transtrix' ),
		description: __(
			'The active theme, and its parent when it has one.',
			'transtrix'
		),
	},
	{
		id: 'plugins',
		label: __( 'Plugins', 'transtrix' ),
		description: __(
			'Installed plugins, so the new site has the same features.',
			'transtrix'
		),
	},
];

export const sectionLabel = ( id ) =>
	SECTIONS.find( ( section ) => id === section.id )?.label ??
	humanizeSlug( id );

/** The statuses an export can carry, in the order a user thinks about them. */
export const POST_STATUSES = [
	{ value: 'publish', label: __( 'Published', 'transtrix' ) },
	{ value: 'draft', label: __( 'Draft', 'transtrix' ) },
	{ value: 'pending', label: __( 'Pending', 'transtrix' ) },
	{ value: 'private', label: __( 'Private', 'transtrix' ) },
	{ value: 'future', label: __( 'Scheduled', 'transtrix' ) },
];

export const postStatusLabel = ( status ) =>
	POST_STATUSES.find( ( entry ) => status === entry.value )?.label ??
	humanizeSlug( status );

/**
 * Result counts come back keyed by machine name. A run reports the same four
 * numbers wherever it is shown, so the tiles, the report and the run details
 * dialog all read them from here rather than printing the key.
 */
const COUNT_LABELS = {
	created: __( 'Created', 'transtrix' ),
	updated: __( 'Updated', 'transtrix' ),
	skipped: __( 'Skipped', 'transtrix' ),
	failed: __( 'Failed', 'transtrix' ),
	media: __( 'Media', 'transtrix' ),
	items: __( 'Items', 'transtrix' ),
	entries: __( 'Files', 'transtrix' ),
	bytes: __( 'Size', 'transtrix' ),
};

export const countLabel = ( key ) => COUNT_LABELS[ key ] ?? humanizeSlug( key );
