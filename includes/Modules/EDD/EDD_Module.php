<?php
/**
 * The Easy Digital Downloads connector.
 *
 * @package Transtrix
 */

namespace Transtrix\Modules\EDD;

use Transtrix\Contracts\Module;
use Transtrix\Import\Restore_Point;
use Transtrix\Reference\Id_Map;
use Transtrix\Result\Report;
use Transtrix\Runner\Job;
use Transtrix\Runner\Object_Query;

defined( 'ABSPATH' ) || exit;

/**
 * Downloads with their prices, files and bundles, plus categories, tags and
 * discount codes.
 *
 * Data, not code (invariant A1). Discount codes are not posts, so they reach
 * the engine through the module payload (EDD_Discounts).
 *
 * @since 0.3.0
 */
class EDD_Module extends Module {

	/**
	 * EDD 2.x post types. EDD 3 keeps orders, discounts and logs in its own
	 * tables; rows left behind in the posts table are never read as content.
	 */
	const LEGACY = array( 'edd_payment', 'edd_discount', 'edd_log' );

	/**
	 * Meta keys that are never exported.
	 *
	 * Sales and earnings are derived from orders; EDD recalculates them. A
	 * download-limit override is keyed by an order id from the source site.
	 */
	const DERIVED_META = array(
		'_edd_download_sales',
		'_edd_download_earnings',
		'_edd_download_gross_sales',
		'_edd_download_gross_earnings',
		'_edd_download_limit_override_*',
	);

	/**
	 * EDD components whose tables this module writes to.
	 */
	const REQUIRED_TABLES = array( 'adjustment', 'customer', 'customer_address', 'customer_email_address', 'note', 'order', 'order_item', 'order_adjustment', 'order_address', 'order_transaction' );

	/**
	 * Module id.
	 *
	 * @since 0.3.0
	 *
	 * @return string
	 */
	public function id(): string {
		return 'edd';
	}

	/**
	 * Human label.
	 *
	 * @since 0.3.0
	 *
	 * @return string
	 */
	public function label(): string {
		return __( 'Easy Digital Downloads', 'transtrix' );
	}

	/**
	 * Whether EDD 3 or later is active.
	 *
	 * A constant, not post_type_exists( 'download' ): modules register on
	 * plugins_loaded, before EDD registers its post type on init. EDD 2 stored
	 * discounts as posts and is not supported.
	 *
	 * @since 0.3.0
	 *
	 * @return bool
	 */
	public function is_available(): bool {
		return defined( 'EDD_VERSION' ) && version_compare( EDD_VERSION, '3.0', '>=' );
	}

	/**
	 * Card subtitle.
	 *
	 * @since 0.3.0
	 *
	 * @return string
	 */
	public function source(): string {
		return defined( 'EDD_VERSION' )
			/* translators: %s: Easy Digital Downloads version. */
			? sprintf( __( 'Easy Digital Downloads v%s', 'transtrix' ), EDD_VERSION )
			: __( 'Easy Digital Downloads', 'transtrix' );
	}

	/**
	 * Card description.
	 *
	 * @since 0.3.0
	 *
	 * @return string
	 */
	public function description(): string {
		return __( 'Downloads with their prices, files and bundles, plus categories, tags and discount codes. Orders, refunds and customers can come too; importing them never charges or emails anyone. Files for sale stay protected on the new site.', 'transtrix' );
	}

	/**
	 * Content post types.
	 *
	 * @since 0.3.0
	 *
	 * @return string[]
	 */
	public function post_types(): array {
		return array( 'download' );
	}

	/**
	 * A bundle cannot be sold without the downloads it contains.
	 *
	 * @since 0.3.0
	 *
	 * @return string[]
	 */
	public function followed_post_types(): array {
		return array( 'download' );
	}

	/**
	 * Never exported.
	 *
	 * @since 0.3.0
	 *
	 * @return string[]
	 */
	public function excluded_post_types(): array {
		return self::LEGACY;
	}

	/**
	 * Meta keys that must never leave the site.
	 *
	 * @since 0.3.0
	 *
	 * @return string[]
	 */
	public function excluded_meta_keys(): array {
		return self::DERIVED_META;
	}

	/**
	 * Taxonomies.
	 *
	 * @since 0.3.0
	 *
	 * @return string[]
	 */
	public function taxonomies(): array {
		return array( 'download_category', 'download_tag' );
	}

	/**
	 * Reference hints.
	 *
	 * @since 0.3.0
	 *
	 * @return array<string,string>
	 */
	public function reference_hints(): array {
		return EDD_Hints::all();
	}

	/**
	 * Paid files live where the web server will not serve them.
	 *
	 * @since 0.3.0
	 *
	 * @return string[]
	 */
	public function protected_upload_dirs(): array {
		return array( function_exists( 'edd_get_uploads_base_dir' ) ? (string) edd_get_uploads_base_dir() : 'edd' );
	}

	/**
	 * Discount codes, orders and customers are rows in EDD's own tables, not posts.
	 *
	 * Orders and customers are left out while EDD's 2.x-to-3 upgrade is
	 * unfinished: part of the history would still be in the old format.
	 *
	 * @since 0.3.0
	 *
	 * @return array<string,string>
	 */
	public function payload_types(): array {
		$types = array( EDD_Discounts::KIND => __( 'Discount codes', 'transtrix' ) );

		if ( ! get_option( 'edd_v3_migration_pending' ) ) {
			$types[ EDD_Orders::KIND ]    = __( 'Orders', 'transtrix' );
			$types[ EDD_Customers::KIND ] = __( 'Customers', 'transtrix' );
		}

		return $types;
	}

	/**
	 * Discount, order and customer counts.
	 *
	 * @since 0.3.0
	 *
	 * @return array<string,int>
	 */
	public function payload_counts(): array {
		return array(
			EDD_Discounts::KIND => EDD_Discounts::count(),
			EDD_Orders::KIND    => EDD_Orders::count(),
			EDD_Customers::KIND => EDD_Customers::count(),
		);
	}

	/**
	 * The chosen payload types, plus whatever the chosen orders need.
	 *
	 * An order's customer and its discount codes travel with it even when
	 * those types are unticked: without them the order loses its buyer and
	 * its discount line names nothing.
	 *
	 * @since 0.3.0
	 *
	 * @param Job $job The export job.
	 * @return array<string,mixed>
	 */
	public function export_payload( Job $job ): array {
		$types  = array_intersect( (array) $job->get_state( 'payload_types', array() ), array_keys( $this->payload_types() ) );
		$out    = array( 'source' => home_url() );
		$orders = in_array( EDD_Orders::KIND, $types, true ) ? EDD_Orders::export() : null;

		if ( null !== $orders ) {
			$out['orders'] = $orders['orders'];
		}

		if ( in_array( EDD_Customers::KIND, $types, true ) ) {
			$out['customers'] = EDD_Customers::export( null );
		} elseif ( null !== $orders ) {
			$out['customers'] = EDD_Customers::export( $orders['customer_ids'] );
		}

		if ( in_array( EDD_Discounts::KIND, $types, true ) ) {
			$out['discounts'] = EDD_Discounts::export();
		} elseif ( null !== $orders ) {
			$out['discounts'] = EDD_Discounts::export( $orders['discount_ids'] );
		}

		return array( 'source' => home_url() ) === $out ? array() : $out;
	}

	/**
	 * Discount codes, customers and orders a dry run would create.
	 *
	 * @since 0.3.0
	 *
	 * @param array<string,mixed> $payload The package payload.
	 * @return int
	 */
	public function payload_preview( array $payload ): int {
		$total = 0;

		foreach ( $this->payload_order() as $key ) {
			$total += count( (array) ( $payload[ $key ] ?? array() ) );
		}

		return $total;
	}

	/**
	 * Discount codes, customers and orders, after downloads are linked.
	 *
	 * @since 0.3.0
	 *
	 * @param Job                 $job     The import job.
	 * @param array<string,mixed> $payload The package payload, one list holding the next records.
	 * @param Id_Map              $map     Complete id map.
	 * @param Restore_Point       $restore Restore point.
	 * @param Report              $report  Outcome report.
	 * @return void
	 */
	public function import_payload( Job $job, array $payload, Id_Map $map, Restore_Point $restore, Report $report ): void {
		unset( $job );

		EDD_Discounts::import( (array) ( $payload['discounts'] ?? array() ), $map, $restore, $report );
		EDD_Customers::import( (array) ( $payload['customers'] ?? array() ), $map, $restore, $report );
		EDD_Orders::import( (array) ( $payload['orders'] ?? array() ), (string) ( $payload['source'] ?? '' ), $map, $restore, $report );
	}

	/**
	 * Codes first, then customers, then the orders that name both.
	 *
	 * @since 0.3.0
	 *
	 * @return string[]
	 */
	public function payload_order(): array {
		return array( 'discounts', 'customers', 'orders' );
	}

	/**
	 * Undo discount codes, customers, their accounts, and orders.
	 *
	 * @since 0.3.0
	 *
	 * @param string $kind Object kind.
	 * @param int[]  $ids  Ids, newest first.
	 * @return int
	 */
	public function rollback_objects( string $kind, array $ids ): int {
		switch ( $kind ) {
			case EDD_Orders::KIND:
				return EDD_Orders::rollback( $ids );
			case EDD_Customers::KIND:
				return EDD_Customers::rollback( $ids );
			case EDD_Customers::KIND_ACCOUNT:
				return EDD_Customers::rollback_accounts( $ids );
			case EDD_Discounts::KIND:
				return EDD_Discounts::rollback( $ids );
		}

		return 0;
	}

	/**
	 * EDD is active but its database is not ready.
	 *
	 * @since 0.3.0
	 *
	 * @return string[]
	 */
	public function import_blockers(): array {
		if ( get_option( 'edd_v3_migration_pending' ) ) {
			return array( __( 'Easy Digital Downloads has a database upgrade to finish on this site. Open Downloads in the dashboard, finish the upgrade it asks for, then import again. Nothing has been changed.', 'transtrix' ) );
		}

		$missing = array();

		foreach ( self::REQUIRED_TABLES as $name ) {
			$component = function_exists( 'edd_get_component' ) ? edd_get_component( $name ) : null;

			if ( $component && ! $component->get_interface( 'table' )->exists() ) {
				$missing[] = $name;
			}
		}

		if ( array() === $missing ) {
			return array();
		}

		return array(
			sprintf(
				/* translators: %s: comma-separated names of Easy Digital Downloads data tables. */
				__( 'Easy Digital Downloads is active, but its setup is incomplete: some of its data tables are missing (%s). Deactivate and reactivate Easy Digital Downloads, then import again. Nothing has been changed.', 'transtrix' ),
				implode( ', ', $missing )
			),
		);
	}

	/**
	 * Rebuild what EDD derives from orders, and close the protected directory.
	 *
	 * @since 0.3.0
	 *
	 * @param Job    $job    The import job.
	 * @param Report $report The report.
	 * @return void
	 */
	public function after_import( Job $job, Report $report ): void {
		unset( $report );

		$created = (array) $job->get_state( 'created_objects', array() );
		$orders  = array_map( 'intval', (array) ( $created[ EDD_Orders::KIND ] ?? array() ) );

		if ( array() !== $orders ) {
			$this->rebuild_stats( $orders );
		}

		if ( ! function_exists( 'edd_create_protection_files' ) && defined( 'EDD_PLUGIN_DIR' ) ) {
			require_once EDD_PLUGIN_DIR . 'includes/admin/upload-functions.php';
		}

		if ( function_exists( 'edd_create_protection_files' ) ) {
			edd_create_protection_files( true );
		}
	}

	/**
	 * Recalculate the downloads and customers the imported orders count
	 * towards, and move the next order number past the imported ones.
	 *
	 * @since 0.3.0
	 *
	 * @param int[] $order_ids Orders and refunds this import created.
	 * @return void
	 */
	private function rebuild_stats( array $order_ids ): void {
		$downloads = array();
		$customers = array();
		$highest   = 0;

		foreach ( array_chunk( $order_ids, 200 ) as $chunk ) {
			foreach ( (array) edd_get_orders( array( 'id__in' => $chunk, 'number' => 200 ) ) as $order ) { // phpcs:ignore WordPress.Arrays.ArrayDeclarationSpacing.AssociativeArrayFound -- one inline argument list.
				$customers[] = (int) $order->customer_id;

				if ( 'sale' === $order->type && '' !== (string) $order->order_number ) {
					$highest = max( $highest, (int) edd_remove_payment_prefix_postfix( $order->order_number ) );
				}
			}

			$downloads = array_merge( $downloads, wp_list_pluck( (array) edd_get_order_items( array( 'order_id__in' => $chunk, 'number' => 9999 ) ), 'product_id' ) ); // phpcs:ignore WordPress.Arrays.ArrayDeclarationSpacing.AssociativeArrayFound -- one inline argument list.
		}

		EDD_Orders::recalculate( $downloads, $customers );

		// Raised, never lowered, and not undone with the import: an order
		// placed in between may already hold the next number.
		if ( edd_get_option( 'enable_sequential' ) && $highest >= (int) get_option( 'edd_next_order_number' ) ) {
			update_option( 'edd_next_order_number', $highest + 1, false );
		}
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
			'download'          => __( 'Downloads', 'transtrix' ),
			'download_category' => __( 'Download categories', 'transtrix' ),
			'download_tag'      => __( 'Download tags', 'transtrix' ),
		);
	}

	/**
	 * Counts for the module card.
	 *
	 * @since 0.3.0
	 * @since 1.0.0 Counts every status export includes.
	 *
	 * @return array<string,int>
	 */
	public function counts(): array {
		$counts = array( 'download' => Object_Query::count( 'download' ) );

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
