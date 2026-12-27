<?php
/**
 * Where WooCommerce keeps its references.
 *
 * @package Transtrix
 */

namespace Transtrix\Modules\Woo;

defined( 'ABSPATH' ) || exit;

/**
 * The reference map, and nothing else.
 *
 * Attribute values are not here on purpose: variation attribute_pa_* meta,
 * _default_attributes and the term side of _product_attributes all name terms
 * by slug, which already means the same thing on every site.
 *
 * @since 0.1.0
 */
class Woo_Hints {

	/**
	 * Meta key => reference type.
	 *
	 * @since 0.1.0
	 *
	 * @return array<string,string>
	 */
	public static function all(): array {
		return array(
			// Products and variations.
			'_thumbnail_id'              => 'attachment',
			// Comma-separated attachment ids.
			'_product_image_gallery'     => 'attachment[]',
			// Serialized arrays of product ids.
			'_upsell_ids'                => 'post[]',
			'_crosssell_ids'             => 'post[]',
			// A grouped product's members.
			'_children'                  => 'post[]',

			// Coupons: product limits are comma lists, category limits arrays.
			// `!`: a limit whose product did not travel must not turn into no limit.
			'product_ids'                => 'post[]!',
			'exclude_product_ids'        => 'post[]',
			'product_categories'         => 'term:product_cat[]!',
			'exclude_product_categories' => 'term:product_cat[]',
		);
	}
}
