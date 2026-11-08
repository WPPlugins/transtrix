<?php
/**
 * WooCommerce global attributes.
 *
 * @package Transtrix
 */

namespace Transtrix\Modules\Woo;

defined( 'ABSPATH' ) || exit;

/**
 * Carry and recreate the pa_* attribute definitions.
 *
 * A global attribute lives in woocommerce_attribute_taxonomies, not in the
 * terms table, and WooCommerce registers each pa_* taxonomy from that table on
 * init. A package whose terms arrive before their attribute exists loses every
 * one of them, so the definitions travel in the module payload and are created
 * before pass one. Everything goes through WooCommerce's own API.
 *
 * @since 0.1.0
 */
class Woo_Attributes {

	/**
	 * Every global attribute definition on this site.
	 *
	 * All of them rather than only the ones the exported products use: the
	 * list is a handful of rows, and an unused definition costs the target
	 * nothing.
	 *
	 * @since 0.1.0
	 *
	 * @return array<int,array<string,mixed>>
	 */
	public static function export(): array {
		if ( ! function_exists( 'wc_get_attribute_taxonomies' ) ) {
			return array();
		}

		$out = array();

		foreach ( wc_get_attribute_taxonomies() as $tax ) {
			$out[] = array(
				'slug'         => (string) $tax->attribute_name,
				'name'         => (string) $tax->attribute_label,
				'type'         => (string) $tax->attribute_type,
				'order_by'     => (string) $tax->attribute_orderby,
				'has_archives' => (bool) $tax->attribute_public,
			);
		}

		return $out;
	}

	/**
	 * Create the definitions this site lacks and register their taxonomies.
	 *
	 * Matched by slug. An attribute that already exists is left exactly as the
	 * target has it, type and all.
	 *
	 * @since 0.1.0
	 *
	 * @param array<int,mixed> $attributes Output of export() on the source site.
	 * @return void
	 */
	public static function import( array $attributes ): void {
		if ( ! function_exists( 'wc_create_attribute' ) || ! function_exists( 'wc_attribute_taxonomy_name' ) || ! function_exists( 'wc_attribute_taxonomy_id_by_name' ) ) {
			return;
		}

		$created = false;

		foreach ( $attributes as $attribute ) {
			if ( ! is_array( $attribute ) || empty( $attribute['slug'] ) ) {
				continue;
			}

			$slug     = (string) $attribute['slug'];
			$taxonomy = wc_attribute_taxonomy_name( $slug );

			if ( wc_attribute_taxonomy_id_by_name( $slug ) > 0 ) {
				continue;
			}

			$id = wc_create_attribute(
				array(
					'name'         => isset( $attribute['name'] ) ? (string) $attribute['name'] : $slug,
					'slug'         => $slug,
					'type'         => isset( $attribute['type'] ) ? (string) $attribute['type'] : 'select',
					'order_by'     => isset( $attribute['order_by'] ) ? (string) $attribute['order_by'] : 'menu_order',
					'has_archives' => ! empty( $attribute['has_archives'] ),
				)
			);

			if ( is_wp_error( $id ) ) {
				continue;
			}

			$created = true;

			// WooCommerce registers pa_* taxonomies on init, which has already
			// run. Register this one now so its terms can be created in this
			// same request, the way WooCommerce's own CSV importer does.
			if ( ! taxonomy_exists( $taxonomy ) ) {
				// phpcs:disable WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce's own filters.
				$objects = apply_filters( "woocommerce_taxonomy_objects_{$taxonomy}", array( 'product' ) );
				$args    = apply_filters(
					"woocommerce_taxonomy_args_{$taxonomy}",
					array(
						'hierarchical' => false,
						'show_ui'      => false,
						'query_var'    => true,
						'rewrite'      => false,
					)
				);
				// phpcs:enable WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound

				register_taxonomy( $taxonomy, $objects, $args );
			}
		}

		if ( $created ) {
			delete_transient( 'wc_attribute_taxonomies' );
		}
	}
}
