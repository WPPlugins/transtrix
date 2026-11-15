<?php
/**
 * Easy Digital Downloads orders and refunds.
 *
 * @package Transtrix
 */

namespace Transtrix\Modules\EDD;

use Transtrix\Import\Restore_Point;
use Transtrix\Reference\Id_Map;
use Transtrix\Result\Report;

defined( 'ABSPATH' ) || exit;

/**
 * Orders with their items, discounts and fees, addresses, transactions, notes
 * and refunds, read and written row by row through EDD's own functions.
 *
 * An imported order is a record of something that already happened. EDD
 * treats inserting a completed order as a purchase: it counts the discount
 * use, writes a status note and lines up the receipt. So every insert runs
 * with those hooks removed, the order is marked as imported (EDD's own flag
 * that stops its emails) and its follow-up actions as already run.
 *
 * @since 0.3.0
 */
class EDD_Orders {

	/**
	 * Payload type slug, restore-point kind and id-map bucket.
	 */
	const KIND = 'edd_order';

	/**
	 * Orders read per query on export.
	 */
	const PAGE = 50;

	/**
	 * Order meta that remembers where an imported order came from, so a
	 * second import of the same package skips it instead of duplicating it.
	 */
	const SOURCE_META = '_transtrix_source_order';

	/**
	 * Hooks that turn an inserted order into a purchase. Removed while writing.
	 *
	 * The order-status transition has an anonymous listener, so it cannot be
	 * removed by name; the whole hook is saved and put back.
	 */
	const MUTED = array( 'edd_transition_order_status', 'edd_transition_order_item_status', 'edd_update_payment_status' );

	/**
	 * Order columns carried; ids are remapped on import.
	 */
	const ORDER_COLUMNS = array( 'parent', 'order_number', 'status', 'type', 'user_id', 'customer_id', 'email', 'ip', 'gateway', 'mode', 'currency', 'payment_key', 'subtotal', 'discount', 'tax', 'total', 'rate', 'date_created', 'date_modified', 'date_completed', 'date_refundable', 'date_actions_run' );

	/**
	 * Order item columns carried.
	 */
	const ITEM_COLUMNS = array( 'parent', 'order_id', 'product_id', 'product_name', 'price_id', 'cart_index', 'type', 'status', 'quantity', 'amount', 'subtotal', 'discount', 'tax', 'total', 'rate', 'date_created', 'date_modified' );

	/**
	 * Order adjustment (discount, fee, credit) columns carried.
	 */
	const ADJUSTMENT_COLUMNS = array( 'parent', 'object_id', 'object_type', 'type_id', 'type', 'type_key', 'description', 'subtotal', 'tax', 'total', 'rate', 'date_created', 'date_modified' );

	/**
	 * Order address columns carried.
	 */
	const ADDRESS_COLUMNS = array( 'order_id', 'type', 'name', 'address', 'address2', 'city', 'region', 'postal_code', 'country', 'date_created', 'date_modified' );

	/**
	 * Order transaction columns carried.
	 */
	const TRANSACTION_COLUMNS = array( 'object_id', 'object_type', 'transaction_id', 'gateway', 'status', 'total', 'rate', 'date_created', 'date_modified' );

	/**
	 * Order meta never exported: payment gateway records (A6), EDD's own
	 * discount-use bookkeeping and email flags, and the import markers.
	 */
	const EXCLUDED_META = array(
		'_edd_discount_claim_*',
		'_edd_discount_legacy_released',
		'_edd_should_send_*',
		'_edd_paypal_*',
		'paypal_order_id',
		'_edds_stripe_*',
		'_edd_stripe_customer_id*',
		'stripe_payment_method_type',
		'square_order_id',
		'_edd_imported',
		self::SOURCE_META,
	);

	/**
	 * Every sale with its refunds, plus the customers and discounts they name.
	 *
	 * @since 0.3.0
	 *
	 * @return array{orders:array<int,array<string,mixed>>,customer_ids:int[],discount_ids:int[]}
	 */
	public static function export(): array {
		$out = array(
			'orders'       => array(),
			'customer_ids' => array(),
			'discount_ids' => array(),
		);

		if ( ! function_exists( 'edd_get_orders' ) ) {
			return $out;
		}

		// A page at a time, dropping the object cache between pages: a store's
		// whole order history does not fit in one request's memory as objects.
		for ( $offset = 0; ; $offset += self::PAGE ) {
			$sales = (array) edd_get_orders(
				array(
					'type'    => 'sale',
					'number'  => self::PAGE,
					'offset'  => $offset,
					'orderby' => 'id',
					'order'   => 'ASC',
				)
			);

			foreach ( $sales as $sale ) {
				$record = self::record( $sale );

				$out['orders'][]       = $record;
				$out['customer_ids'][] = (int) $sale->customer_id;

				foreach ( $record['adjustments'] as $adjustment ) {
					if ( 'discount' === $adjustment['type'] && (int) $adjustment['type_id'] > 0 ) {
						$out['discount_ids'][] = (int) $adjustment['type_id'];
					}
				}
			}

			if ( count( $sales ) < self::PAGE ) {
				break;
			}

			wp_cache_flush_runtime();
		}

		$out['customer_ids'] = array_values( array_unique( array_filter( $out['customer_ids'] ) ) );
		$out['discount_ids'] = array_values( array_unique( $out['discount_ids'] ) );

		return $out;
	}

	/**
	 * One sale and its refunds, flattened into rows that keep their source ids.
	 *
	 * @since 0.3.0
	 *
	 * @param object $sale The sale order.
	 * @return array<string,mixed>
	 */
	private static function record( $sale ): array {
		$orders = array_merge(
			array( $sale ),
			(array) edd_get_orders(
				array(
					'type'    => 'refund',
					'parent'  => (int) $sale->id,
					'number'  => 999,
					'orderby' => 'id',
					'order'   => 'ASC',
				)
			)
		);
		$ids    = array_map( 'intval', wp_list_pluck( $orders, 'id' ) );
		$items  = EDD_Rows::list_of( (array) edd_get_order_items( array( 'order_id__in' => $ids, 'number' => 999, 'orderby' => 'id', 'order' => 'ASC' ) ), self::ITEM_COLUMNS ); // phpcs:ignore WordPress.Arrays.ArrayDeclarationSpacing.AssociativeArrayFound -- one inline argument list.

		$adjustments = (array) edd_get_order_adjustments( array( 'object_type' => 'order', 'object_id__in' => $ids, 'number' => 999 ) ); // phpcs:ignore WordPress.Arrays.ArrayDeclarationSpacing.AssociativeArrayFound -- one inline argument list.

		if ( array() !== $items ) {
			$adjustments = array_merge( $adjustments, (array) edd_get_order_adjustments( array( 'object_type' => 'order_item', 'object_id__in' => wp_list_pluck( $items, 'id' ), 'number' => 999 ) ) ); // phpcs:ignore WordPress.Arrays.ArrayDeclarationSpacing.AssociativeArrayFound -- one inline argument list.
		}

		// By id: a refund's adjustment names the one it refunds as its parent.
		usort(
			$adjustments,
			static function ( $a, $b ) {
				return (int) $a->id - (int) $b->id;
			}
		);

		$meta      = array();
		$notes     = array();
		$overrides = array();

		foreach ( $orders as $order ) {
			$meta[ (int) $order->id ]  = EDD_Rows::meta( (array) edd_get_order_meta( (int) $order->id ), self::EXCLUDED_META );
			$notes[ (int) $order->id ] = EDD_Rows::notes( 'order', (int) $order->id );
		}

		foreach ( $items as $index => $item ) {
			$items[ $index ]['meta'] = EDD_Rows::meta( (array) edd_get_order_item_meta( (int) $item['id'] ) );

			$override = get_post_meta( (int) $item['product_id'], '_edd_download_limit_override_' . (int) $sale->id, true );

			if ( '' !== $override ) {
				$overrides[ (int) $item['product_id'] ] = $override;
			}
		}

		$adjustments = EDD_Rows::list_of( $adjustments, self::ADJUSTMENT_COLUMNS );

		foreach ( $adjustments as $index => $adjustment ) {
			$adjustments[ $index ]['meta'] = EDD_Rows::meta( (array) edd_get_order_adjustment_meta( (int) $adjustment['id'] ) );
		}

		return array(
			'id'              => (int) $sale->id,
			'orders'          => EDD_Rows::list_of( $orders, self::ORDER_COLUMNS ),
			'meta'            => $meta,
			'items'           => $items,
			'adjustments'     => $adjustments,
			'addresses'       => EDD_Rows::list_of( (array) edd_get_order_addresses( array( 'order_id__in' => $ids, 'number' => 999 ) ), self::ADDRESS_COLUMNS ), // phpcs:ignore WordPress.Arrays.ArrayDeclarationSpacing.AssociativeArrayFound -- one inline argument list.
			'transactions'    => EDD_Rows::list_of( (array) edd_get_order_transactions( array( 'object_type' => 'order', 'object_id__in' => $ids, 'number' => 999 ) ), self::TRANSACTION_COLUMNS ), // phpcs:ignore WordPress.Arrays.ArrayDeclarationSpacing.AssociativeArrayFound -- one inline argument list.
			'notes'           => $notes,
			'limit_overrides' => $overrides,
		);
	}

	/**
	 * Write each sale with its refunds.
	 *
	 * @since 0.3.0
	 *
	 * @param array<int,mixed> $records Order records.
	 * @param string           $source  Source site URL.
	 * @param Id_Map           $map     Complete id map.
	 * @param Restore_Point    $restore Restore point.
	 * @param Report           $report  Outcome report.
	 * @return void
	 */
	public static function import( array $records, string $source, Id_Map $map, Restore_Point $restore, Report $report ): void {
		if ( ! function_exists( 'edd_add_order' ) ) {
			return;
		}

		$saved = self::silence();

		try {
			foreach ( $records as $record ) {
				if ( is_array( $record ) ) {
					self::import_one( $record, $source, $map, $restore, $report );
				}
			}
		} finally {
			self::unsilence( $saved );
		}
	}

	/**
	 * Import one sale and its refunds.
	 *
	 * @since 0.3.0
	 *
	 * @param array<string,mixed> $record  Order record.
	 * @param string              $source  Source site URL.
	 * @param Id_Map              $map     Id map.
	 * @param Restore_Point       $restore Restore point.
	 * @param Report              $report  Outcome report.
	 * @return void
	 */
	private static function import_one( array $record, string $source, Id_Map $map, Restore_Point $restore, Report $report ): void {
		$old_id = (int) ( $record['id'] ?? 0 );
		$marker = $source . '#' . $old_id;
		$label  = sprintf(
			/* translators: %d: order number on the source site. */
			__( 'Order #%d', 'transtrix' ),
			$old_id
		);

		$existing = edd_get_orders(
			array(
				'number'     => 1,
				'meta_query' => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- one marker lookup, limit 1, idempotent re-import.
					array(
						'key'   => self::SOURCE_META,
						'value' => $marker,
					),
				),
			)
		);

		if ( array() !== (array) $existing ) {
			$map->add( self::KIND, $old_id, (int) current( (array) $existing )->id );
			$report->add_skipped();
			return;
		}

		$has_discount = in_array( 'discount', wp_list_pluck( (array) ( $record['adjustments'] ?? array() ), 'type' ), true );

		foreach ( (array) ( $record['orders'] ?? array() ) as $order ) {
			$new_id = self::add_order( (array) $order, $map );

			if ( ! $new_id ) {
				if ( (int) ( $order['id'] ?? 0 ) === $old_id ) {
					$report->add_failure( $label, __( 'Easy Digital Downloads could not save this order.', 'transtrix' ) );
					return;
				}

				$report->add_warning( $label, __( 'A refund of this order could not be saved.', 'transtrix' ) );
				continue;
			}

			$restore->record_created_object( self::KIND, $new_id );
			$map->add( self::KIND, (int) $order['id'], $new_id );

			// EDD's own flag: its receipt and admin notice never go out for this order.
			edd_add_order_meta( $new_id, '_edd_imported', 1 );

			// Without it, deleting this order later would give back a discount
			// use this site never counted.
			if ( $has_discount ) {
				edd_add_order_meta( $new_id, '_edd_discount_legacy_released', time() );
			}

			foreach ( (array) ( $record['meta'][ (int) $order['id'] ] ?? array() ) as $key => $values ) {
				foreach ( (array) $values as $value ) {
					edd_add_order_meta( $new_id, (string) $key, $value );
				}
			}

			EDD_Rows::add_notes( (array) ( $record['notes'][ (int) $order['id'] ] ?? array() ), 'order', $new_id, $map );
		}

		$new_sale = (int) $map->get( self::KIND, $old_id );
		edd_add_order_meta( $new_sale, self::SOURCE_META, $marker );

		$unresolved = self::add_items( (array) ( $record['items'] ?? array() ), $map );
		self::add_adjustments( (array) ( $record['adjustments'] ?? array() ), $map );

		foreach ( (array) ( $record['addresses'] ?? array() ) as $address ) {
			$address['order_id'] = (int) $map->get( self::KIND, (int) ( $address['order_id'] ?? 0 ) );

			if ( $address['order_id'] > 0 ) {
				edd_add_order_address( array_intersect_key( $address, array_flip( self::ADDRESS_COLUMNS ) ) );
			}
		}

		foreach ( (array) ( $record['transactions'] ?? array() ) as $transaction ) {
			$transaction['object_id'] = (int) $map->get( self::KIND, (int) ( $transaction['object_id'] ?? 0 ) );

			if ( $transaction['object_id'] > 0 ) {
				edd_add_order_transaction( array_intersect_key( $transaction, array_flip( self::TRANSACTION_COLUMNS ) ) );
			}
		}

		// The override is keyed by the order, so it can only be written now.
		foreach ( (array) ( $record['limit_overrides'] ?? array() ) as $product_id => $limit ) {
			$new_product = $map->get( 'post', (int) $product_id );

			if ( null !== $new_product ) {
				update_post_meta( $new_product, '_edd_download_limit_override_' . $new_sale, $limit );
			}
		}

		$report->add_created();

		if ( $unresolved > 0 ) {
			$report->add_warning(
				$label,
				sprintf(
					/* translators: %d: number of order lines. */
					_n( '%d line refers to a download that was not in this package, so it keeps its name and price but links to no download.', '%d lines refer to downloads that were not in this package, so they keep their names and prices but link to no download.', $unresolved, 'transtrix' ),
					$unresolved
				)
			);
		}
	}

	/**
	 * Insert one sale or refund row, its ids remapped.
	 *
	 * @since 0.3.0
	 *
	 * @param array<string,mixed> $order Order row.
	 * @param Id_Map              $map   Id map.
	 * @return int New order id, or 0.
	 */
	private static function add_order( array $order, Id_Map $map ): int {
		$data     = array_intersect_key( $order, array_flip( self::ORDER_COLUMNS ) );
		$customer = (int) $map->get( EDD_Customers::KIND, (int) ( $data['customer_id'] ?? 0 ) );
		$user     = (int) ( $data['user_id'] ?? 0 ) > 0 ? $map->get( 'user', (int) $data['user_id'] ) : 0;

		// A customer matched on this site brings the account it already has here.
		if ( null === $user ) {
			$found = $customer > 0 ? edd_get_customer( $customer ) : null;
			$user  = $found ? (int) $found->user_id : 0;
		}

		$data['parent']      = 'refund' === ( $data['type'] ?? '' ) ? (int) $map->get( self::KIND, (int) ( $data['parent'] ?? 0 ) ) : 0;
		$data['customer_id'] = $customer;
		$data['user_id']     = (int) $user;
		// Tax rates do not travel; the order keeps its rate and tax as recorded.
		$data['tax_rate_id'] = null;

		if ( empty( $data['date_actions_run'] ) && ! empty( $data['date_completed'] ) ) {
			$data['date_actions_run'] = $data['date_completed'];
		}

		return (int) edd_add_order( $data );
	}

	/**
	 * Insert order items, products remapped. Refund items follow the items they refund.
	 *
	 * @since 0.3.0
	 *
	 * @param array<int,mixed> $items Item rows, oldest first.
	 * @param Id_Map           $map   Id map.
	 * @return int Lines whose download is not on this site.
	 */
	private static function add_items( array $items, Id_Map $map ): int {
		$unresolved = 0;

		foreach ( $items as $item ) {
			$item = (array) $item;
			$data = array_intersect_key( $item, array_flip( self::ITEM_COLUMNS ) );
			$old  = (int) ( $data['product_id'] ?? 0 );

			// Never keep a source id: on this site it is some other post.
			$data['product_id'] = $old > 0 ? (int) $map->get( 'post', $old ) : 0;
			$data['order_id']   = (int) $map->get( self::KIND, (int) ( $data['order_id'] ?? 0 ) );
			$data['parent']     = (int) ( $data['parent'] ?? 0 ) > 0 ? (int) $map->get( 'edd_order_item', (int) $data['parent'] ) : 0;

			if ( 0 === $data['order_id'] ) {
				continue;
			}

			if ( $old > 0 && 0 === $data['product_id'] && 0 === $data['parent'] ) {
				++$unresolved;
			}

			$new_id = (int) edd_add_order_item( $data );

			if ( ! $new_id ) {
				continue;
			}

			$map->add( 'edd_order_item', (int) $item['id'], $new_id );

			foreach ( (array) ( $item['meta'] ?? array() ) as $key => $values ) {
				foreach ( (array) $values as $value ) {
					edd_add_order_item_meta( $new_id, (string) $key, $value );
				}
			}
		}

		return $unresolved;
	}

	/**
	 * Insert discounts, fees and credits on orders and items.
	 *
	 * @since 0.3.0
	 *
	 * @param array<int,mixed> $adjustments Adjustment rows, oldest first.
	 * @param Id_Map           $map         Id map.
	 * @return void
	 */
	private static function add_adjustments( array $adjustments, Id_Map $map ): void {
		foreach ( $adjustments as $adjustment ) {
			$adjustment = (array) $adjustment;
			$data       = array_intersect_key( $adjustment, array_flip( self::ADJUSTMENT_COLUMNS ) );
			$bucket     = 'order_item' === ( $data['object_type'] ?? '' ) ? 'edd_order_item' : self::KIND;

			$data['object_id'] = (int) $map->get( $bucket, (int) ( $data['object_id'] ?? 0 ) );
			$data['parent']    = (int) ( $data['parent'] ?? 0 ) > 0 ? (int) $map->get( 'edd_order_adjustment', (int) $data['parent'] ) : 0;
			// A discount names its code by id; the description keeps the code itself.
			$data['type_id'] = 'discount' === ( $data['type'] ?? '' ) ? $map->get( EDD_Discounts::KIND, (int) ( $data['type_id'] ?? 0 ) ) : null;

			if ( 0 === $data['object_id'] ) {
				continue;
			}

			$new_id = (int) edd_add_order_adjustment( $data );

			if ( ! $new_id ) {
				continue;
			}

			$map->add( 'edd_order_adjustment', (int) $adjustment['id'], $new_id );

			foreach ( (array) ( $adjustment['meta'] ?? array() ) as $key => $values ) {
				foreach ( (array) $values as $value ) {
					edd_add_order_adjustment_meta( $new_id, (string) $key, $value );
				}
			}
		}
	}

	/**
	 * Remove the hooks that make an insert a purchase, and switch EDD's
	 * per-order recalculations off.
	 *
	 * The switch is a filter, not the option itself: a fatal error mid-step
	 * must not leave EDD's recalculations off for good.
	 *
	 * @since 0.3.0
	 *
	 * @return array<string,mixed> The removed hooks, for unsilence().
	 */
	private static function silence(): array {
		global $wp_filter;

		$saved = array();

		foreach ( self::MUTED as $hook ) {
			$saved[ $hook ] = $wp_filter[ $hook ] ?? null;
			remove_all_actions( $hook );
		}

		add_filter( 'pre_option__edd_v30_doing_order_migration', '__return_true' );

		return $saved;
	}

	/**
	 * Put back what silence() removed.
	 *
	 * @since 0.3.0
	 *
	 * @param array<string,mixed> $saved What silence() returned.
	 * @return void
	 */
	private static function unsilence( array $saved ): void {
		global $wp_filter;

		foreach ( $saved as $hook => $hooks ) {
			if ( null === $hooks ) {
				unset( $wp_filter[ $hook ] );
			} else {
				$wp_filter[ $hook ] = $hooks; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- restoring the exact hook object silence() took out.
			}
		}

		remove_filter( 'pre_option__edd_v30_doing_order_migration', '__return_true' );
	}

	/**
	 * Delete orders and refunds this import created, then rebuild the stats
	 * that counted them.
	 *
	 * @since 0.3.0
	 *
	 * @param int[] $ids Ids, newest first: refunds before their sale.
	 * @return int How many were deleted.
	 */
	public static function rollback( array $ids ): int {
		$deleted   = 0;
		$downloads = array();
		$customers = array();

		foreach ( $ids as $id ) {
			$order = edd_get_order( (int) $id );

			if ( ! $order ) {
				continue;
			}

			$customers[] = (int) $order->customer_id;

			foreach ( (array) edd_get_order_items( array( 'order_id' => (int) $id, 'number' => 999 ) ) as $item ) { // phpcs:ignore WordPress.Arrays.ArrayDeclarationSpacing.AssociativeArrayFound -- one inline argument list.
				$downloads[] = (int) $item->product_id;
				delete_post_meta( (int) $item->product_id, '_edd_download_limit_override_' . (int) $id );
			}

			if ( edd_destroy_order( (int) $id ) ) {
				++$deleted;
			}
		}

		self::recalculate( $downloads, $customers );

		return $deleted;
	}

	/**
	 * Rebuild sales and earnings for downloads, and purchase totals for customers.
	 *
	 * A large import hands the work to EDD's own background recalculation
	 * instead of doing it in one request.
	 *
	 * @since 0.3.0
	 *
	 * @param int[] $downloads Download ids.
	 * @param int[] $customers Customer ids.
	 * @return void
	 */
	public static function recalculate( array $downloads, array $customers ): void {
		$downloads = array_values( array_unique( array_filter( array_map( 'intval', $downloads ) ) ) );
		$customers = array_values( array_unique( array_filter( array_map( 'intval', $customers ) ) ) );
		$defer     = count( $downloads ) + count( $customers ) > 200 && class_exists( '\\EDD\\Cron\\Events\\SingleEvent' );

		foreach ( $downloads as $id ) {
			if ( $defer && function_exists( 'edd_maybe_schedule_download_recalculation' ) ) {
				edd_maybe_schedule_download_recalculation( $id );
			} elseif ( 'download' === get_post_type( $id ) ) {
				// EDD's recalculation only updates the stats rows, and an
				// imported download has none yet: reading them creates them.
				$download = edd_get_download( $id );
				$download->get_sales();
				$download->get_earnings();
				edd_recalculate_download_sales_earnings( $id );
			}
		}

		foreach ( $customers as $id ) {
			if ( $defer ) {
				\EDD\Cron\Events\SingleEvent::add( time() + MINUTE_IN_SECONDS, 'edd_recalculate_customer_deferred', array( $id ) );
				continue;
			}

			$customer = edd_get_customer( $id );

			if ( $customer ) {
				$customer->recalculate_stats();
			}
		}

		if ( class_exists( '\\EDD\\Orders\\Recalculations' ) ) {
			\EDD\Orders\Recalculations::schedule_store_earnings();
		}
	}

	/**
	 * Sales on this site, any status.
	 *
	 * @since 0.3.0
	 *
	 * @return int
	 */
	public static function count(): int {
		return function_exists( 'edd_count_orders' ) ? (int) edd_count_orders( array( 'type' => 'sale' ) ) : 0;
	}
}
