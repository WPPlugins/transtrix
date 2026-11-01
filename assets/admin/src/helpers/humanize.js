/**
 * Post types and matcher keys arrive from the REST payload as raw machine
 * slugs (`trip-packages`, `shop_order`, `checksum`) because that is what the
 * database and PHP registration use. A user picking what to export should
 * never have to parse a slug — this turns one into a plain label.
 * @param {string} slug
 */
export const humanizeSlug = ( slug ) =>
	String( slug )
		.replace( /[-_]+/g, ' ' )
		.trim()
		.replace( /\b\w/g, ( char ) => char.toUpperCase() );

// A few matcher keys read better as a short phrase than as a title-cased slug.
const MATCH_LABELS = {
	guid: 'Unique ID',
	checksum: 'File content',
	slug: 'URL slug',
	title: 'Title',
	sku: 'SKU',
};

export const humanizeMatchKey = ( key ) =>
	MATCH_LABELS[ key ] ?? humanizeSlug( key );

/**
 * A module carries the names WordPress registered its post types and
 * taxonomies under (`type_labels`). Use those — "Wte Coupon" is a slug in
 * disguise, "Coupons" is what the user sees everywhere else in wp-admin.
 * Falls back to the slug only when a type is not registered on this site.
 * @param {Object} labels
 * @param {string} slug
 */
export const typeLabel = ( labels, slug ) =>
	labels?.[ slug ] || humanizeSlug( slug );
