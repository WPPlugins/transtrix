<?php
/**
 * The WooCommerce connector.
 *
 * @package Transtrix
 */

namespace Transtrix\Modules\Woo;

use Transtrix\Contracts\Module;
use Transtrix\Import\Restore_Point;
use Transtrix\Reference\Id_Map;
use Transtrix\Result\Report;
use Transtrix\Runner\Job;
use Transtrix\Runner\Object_Query;

defined( 'ABSPATH' ) || exit;

/**
 * Products, variations and coupons, with their categories, tags, shipping
 * classes and global attributes.
 *
 * Data, not code (invariant A1). The one piece of behaviour, recreating global
 * attributes, lives in Woo_Attributes and reaches the engine through the
 * module payload.
 *
 * @since 0.1.0
 */
class Woo_Module extends Module {

	/**
	 * Post types never read as posts.
	 *
	 * Orders do travel, but only through Woo_Orders and the CRUD API: under
	 * HPOS these rows are placeholders, and reading them as posts would export
	 * empty orders on one site and full ones on another.
	 */
	const TRANSACTIONAL = array( 'shop_order', 'shop_order_refund', 'shop_order_placehold' );

	/**
	 * Meta keys that are never exported.
	 *
	 * Sales and rating totals are derived from orders and reviews on the
	 * source site; on the target they would be numbers nothing backs up.
	 * WooCommerce recalculates them itself. A coupon's _used_by rows are the
	 * email addresses and account ids of the source site's customers.
	 */
	const DERIVED_META = array(
		'total_sales',
		'_wc_average_rating',
		'_wc_rating_count',
		'_wc_review_count',
		'_product_version',
		'_used_by',
		'_maybe_used_by_*',
	);

	/**
	 * Tables WooCommerce's installer creates that this module writes through.
	 */
	const REQUIRED_TABLES = array( 'woocommerce_attribute_taxonomies', 'wc_product_meta_lookup' );

	/**
	 * Module id.
	 *
	 * @since 0.1.0
	 *
	 * @return string
	 */
	public function id(): string {
		return 'woocommerce';
	}

	/**
	 * Human label.
	 *
	 * @since 0.1.0
	 *
	 * @return string
	 */
	public function label(): string {
		return __( 'WooCommerce', 'transtrix' );
	}

	/**
	 * Whether WooCommerce is active.
	 *
	 * A constant, not post_type_exists( 'product' ): modules register on
	 * plugins_loaded, before WooCommerce registers its post types on init.
	 *
	 * @since 0.1.0
	 *
	 * @return bool
	 */
	public function is_available(): bool {
		return defined( 'WC_VERSION' ) || class_exists( '\\WooCommerce' );
	}

	/**
	 * Card subtitle.
	 *
	 * @since 0.1.0
	 *
	 * @return string
	 */
	public function source(): string {
		return defined( 'WC_VERSION' )
			/* translators: %s: WooCommerce version. */
			? sprintf( __( 'WooCommerce v%s', 'transtrix' ), WC_VERSION )
			: __( 'WooCommerce', 'transtrix' );
	}

	/**
	 * Card description.
	 *
	 * @since 0.1.0
	 *
	 * @return string
	 */
	public function description(): string {
		return __( 'Products with their variations, images and attributes, plus coupons, categories, tags and shipping classes. Orders, refunds and customers can come too; importing them never charges, emails or restocks anything.', 'transtrix' );
	}

	/**
	 * Content post types.
	 *
	 * @since 0.1.0
	 *
	 * @return string[]
	 */
	public function post_types(): array {
		return array( 'product', 'product_variation', 'shop_coupon' );
	}

	/**
	 * Variations belong to a product and travel with it.
	 *
	 * @since 0.1.0
	 *
	 * @return string[]
	 */
	public function dependent_post_types(): array {
		return array( 'product_variation' );
	}

	/**
	 * Never exported.
	 *
	 * @since 0.1.0
	 *
	 * @return string[]
	 */
	public function excluded_post_types(): array {
		return self::TRANSACTIONAL;
	}

	/**
	 * Meta keys that must never leave the site.
	 *
	 * @since 0.1.0
	 *
	 * @return string[]
	 */
	public function excluded_meta_keys(): array {
		return self::DERIVED_META;
	}

	/**
	 * Taxonomies, including one pa_* per global attribute.
	 *
	 * The product_type and product_visibility taxonomies are WooCommerce's own internal
	 * terms. They travel by slug and already exist on any installed site.
	 *
	 * @since 0.1.0
	 *
	 * @return string[]
	 */
	public function taxonomies(): array {
		$taxonomies = array( 'product_cat', 'product_tag', 'product_shipping_class', 'product_type', 'product_visibility' );

		foreach ( Woo_Attributes::export() as $attribute ) {
			$taxonomies[] = 'pa_' . $attribute['slug'];
		}

		return $taxonomies;
	}

	/**
	 * Reference hints.
	 *
	 * @since 0.1.0
	 *
	 * @return array<string,string>
	 */
	public function reference_hints(): array {
		return Woo_Hints::all();
	}

	/**
	 * Term meta holding references: a category's or brand's image.
	 *
	 * @since 1.0.0
	 *
	 * @return array<string,string>
	 */
	public function term_reference_hints(): array {
		return array( 'thumbnail_id' => 'attachment' );
	}

	/**
	 * Global attribute definitions.
	 *
	 * @since 0.1.0
	 *
	 * @param Job $job The export job.
	 * @return array<string,mixed>
	 */
	public function export_payload( Job $job ): array {
		$types = (array) $job->get_state( 'payload_types', array() );

		return array_merge( array( 'attributes' => Woo_Attributes::export() ), Woo_Orders::export( $types ) );
	}

	/**
	 * Create missing global attributes before any pa_* term is imported.
	 *
	 * @since 0.1.0
	 *
	 * @param Job                 $job     The import job.
	 * @param array<string,mixed> $payload The source site's payload.
	 * @return void
	 */
	public function before_import( Job $job, array $payload ): void {
		unset( $job );

		Woo_Attributes::import( isset( $payload['attributes'] ) && is_array( $payload['attributes'] ) ? $payload['attributes'] : array() );
	}

	/**
	 * WooCommerce is active but its install never finished.
	 *
	 * Seen after a failed update or a database restored without its Woo tables:
	 * the plugin loads, but writing a product would leave its lookup rows and
	 * attributes nowhere to go.
	 *
	 * @since 0.1.0
	 *
	 * @return string[]
	 */
	public function import_blockers(): array {
		global $wpdb;

		$missing = array();

		foreach ( self::REQUIRED_TABLES as $table ) {
			$name = $wpdb->prefix . $table;

			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- schema check, no product data read.
			if ( $name !== $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $wpdb->esc_like( $name ) ) ) ) {
				$missing[] = $name;
			}
		}

		if ( array() === $missing ) {
			return array();
		}

		return array(
			sprintf(
				/* translators: %s: comma-separated database table names. */
				__( 'WooCommerce is active, but its setup is incomplete: these database tables are missing: %s. Go to WooCommerce → Status → Tools and run “Verify base database tables”, then import again. Nothing has been changed.', 'transtrix' ),
				implode( ', ', $missing )
			),
		);
	}

	/**
	 * Rebuild what WooCommerce derives from the products just written.
	 *
	 * @since 0.1.0
	 *
	 * @param Job    $job    The import job.
	 * @param Report $report The report.
	 * @return void
	 */
	public function after_import( Job $job, Report $report ): void {
		unset( $report );

		// WooCommerce cached each product's type when pass one inserted it,
		// before pass three assigned the product_type term: a variable product
		// would read back as simple until the cache expired.
		foreach ( (array) $job->get_state( 'imported_ids', array() ) as $post_id ) {
			if ( class_exists( '\\WC_Cache_Helper' ) ) {
				\WC_Cache_Helper::invalidate_cache_group( 'product_' . (int) $post_id );
			}

			if ( function_exists( 'wc_delete_product_transients' ) ) {
				wc_delete_product_transients( (int) $post_id );
			}
		}

		// Only what this import wrote. Rebuilding every product's lookup row and
		// every category count after each import loads the whole catalogue.
		$store   = class_exists( '\\WC_Data_Store' ) ? \WC_Data_Store::load( 'product' ) : null;
		$per_row = null !== $store && method_exists( $store, 'refresh_product_lookup_table' );

		foreach ( (array) $job->get_state( 'imported_ids', array() ) as $post_id ) {
			if ( ! in_array( get_post_type( (int) $post_id ), array( 'product', 'product_variation' ), true ) ) {
				continue;
			}

			if ( $per_row ) {
				$store->refresh_product_lookup_table( (int) $post_id );
			}

			if ( function_exists( '_wc_recount_terms_by_product' ) ) {
				_wc_recount_terms_by_product( (int) $post_id );
			}
		}

		// WooCommerce before 10.8 has no per-product refresh: rebuild, in the background.
		if ( ! $per_row && function_exists( 'wc_update_product_lookup_tables' ) ) {
			wc_update_product_lookup_tables();
		}

		if ( ! function_exists( '_wc_recount_terms_by_product' ) && function_exists( 'wc_recount_all_terms' ) ) {
			wc_recount_all_terms();
		}

		delete_transient( 'wc_attribute_taxonomies' );
	}

	/**
	 * Orders and customers are not posts under HPOS, and customers never are.
	 *
	 * @since 0.1.0
	 *
	 * @return array<string,string>
	 */
	public function payload_types(): array {
		return array(
			Woo_Orders::ORDERS    => __( 'Orders', 'transtrix' ),
			Woo_Orders::CUSTOMERS => __( 'Customers', 'transtrix' ),
		);
	}

	/**
	 * Order and customer counts.
	 *
	 * @since 0.1.0
	 *
	 * @return array<string,int>
	 */
	public function payload_counts(): array {
		return Woo_Orders::counts();
	}

	/**
	 * Orders and customers a dry run would create.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $payload The package payload.
	 * @return int
	 */
	public function payload_preview( array $payload ): int {
		return Woo_Orders::preview( $payload );
	}

	/**
	 * Customers, then orders, after products are linked.
	 *
	 * @since 0.1.0
	 *
	 * @param Job                 $job     The import job.
	 * @param array<string,mixed> $payload The package payload.
	 * @param Id_Map              $map     Complete id map.
	 * @param Restore_Point       $restore Restore point.
	 * @param Report              $report  Outcome report.
	 * @return void
	 */
	public function import_payload( Job $job, array $payload, Id_Map $map, Restore_Point $restore, Report $report ): void {
		unset( $job );

		Woo_Orders::import( $payload, $map, $restore, $report );
	}

	/**
	 * Customers first: an order is tied to the account its customer became.
	 *
	 * @since 0.2.0
	 *
	 * @return string[]
	 */
	public function payload_order(): array {
		return array( 'customers', 'orders' );
	}

	/**
	 * Undo orders and customers.
	 *
	 * @since 0.1.0
	 *
	 * @param string $kind Object kind.
	 * @param int[]  $ids  Ids, newest first.
	 * @return int
	 */
	public function rollback_objects( string $kind, array $ids ): int {
		return Woo_Orders::rollback( $kind, $ids );
	}

	/**
	 * Readable names for types this module owns, for when its plugin is inactive.
	 *
	 * @since 1.0.0
	 *
	 * @return array<string,string>
	 */
	public function type_names(): array {
		return array(
			'product'           => __( 'Products', 'transtrix' ),
			'product_variation' => __( 'Product variations', 'transtrix' ),
			'shop_coupon'       => __( 'Coupons', 'transtrix' ),
			'product_cat'       => __( 'Product categories', 'transtrix' ),
			'product_tag'       => __( 'Product tags', 'transtrix' ),
		);
	}

	/**
	 * Counts for the module card.
	 *
	 * @since 0.1.0
	 * @since 1.0.0 Counts every status export includes.
	 *
	 * @return array<string,int>
	 */
	public function counts(): array {
		$counts = array();

		foreach ( $this->post_types() as $post_type ) {
			$counts[ $post_type ] = Object_Query::count( $post_type );
		}

		foreach ( $this->taxonomies() as $taxonomy ) {
			if ( ! taxonomy_exists( $taxonomy ) ) {
				continue;
			}

			$total = wp_count_terms(
				array(
					'taxonomy'   => $taxonomy,
					'hide_empty' => false,
				)
			);

			$counts[ $taxonomy ] = is_wp_error( $total ) ? 0 : (int) $total;
		}

		return $counts;
	}
}
