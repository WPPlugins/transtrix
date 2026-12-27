<?php
/**
 * WooCommerce orders and customers.
 *
 * @package Transtrix
 */

namespace Transtrix\Modules\Woo;

use Transtrix\Import\Account_Importer;
use Transtrix\Import\Restore_Point;
use Transtrix\Reference\Id_Map;
use Transtrix\Result\Report;

defined( 'ABSPATH' ) || exit;

/**
 * Orders, refunds, notes and customers, read and written only through
 * WooCommerce's CRUD API so the same code works with HPOS on or off.
 *
 * An imported order is a record of something that already happened. So it is
 * written with stock, coupon usage and sales counts marked as already
 * recorded, no payment gateway is called, its totals are kept exactly as they
 * were rather than recalculated, and the importer blocks all mail while it runs.
 *
 * @since 0.1.0
 */
class Woo_Orders {

	/**
	 * Payload type slug for orders.
	 */
	const ORDERS = 'shop_order';

	/**
	 * Payload type slug for customers.
	 */
	const CUSTOMERS = 'wc_customer';

	/**
	 * Restore-point kind and id-map bucket for orders and refunds.
	 */
	const KIND_ORDER = 'wc_order';

	/**
	 * Orders read per query on export.
	 */
	const PAGE = 100;

	/**
	 * Restore-point kind for customers.
	 */
	const KIND_CUSTOMER = 'wc_customer';

	/**
	 * Order meta key that remembers where an imported order came from, so a
	 * second import of the same package skips it instead of duplicating it.
	 */
	const SOURCE_META = '_transtrix_source_order';

	/**
	 * Item classes by item type.
	 */
	const ITEM_CLASSES = array(
		'line_item' => 'WC_Order_Item_Product',
		'shipping'  => 'WC_Order_Item_Shipping',
		'fee'       => 'WC_Order_Item_Fee',
		'coupon'    => 'WC_Order_Item_Coupon',
		'tax'       => 'WC_Order_Item_Tax',
	);

	/**
	 * Order props carried as-is. Addresses, items and dates are handled apart.
	 */
	const ORDER_PROPS = array(
		'status',
		'currency',
		'prices_include_tax',
		'discount_total',
		'discount_tax',
		'shipping_total',
		'shipping_tax',
		'cart_tax',
		'total',
		'order_key',
		'payment_method',
		'payment_method_title',
		'transaction_id',
		'customer_ip_address',
		'customer_user_agent',
		'created_via',
		'customer_note',
	);

	/**
	 * Date props, carried as timestamps.
	 */
	const DATE_PROPS = array( 'date_created', 'date_modified', 'date_paid', 'date_completed' );

	// ------------------------------------------------------------------ export.

	/**
	 * The payload slice for the chosen types.
	 *
	 * @since 0.1.0
	 *
	 * @param string[] $types Chosen payload type slugs.
	 * @return array<string,mixed>
	 */
	public static function export( array $types ): array {
		if ( ! function_exists( 'wc_get_orders' ) ) {
			return array();
		}

		$out = array( 'source' => home_url() );

		$customer_ids = array();

		if ( in_array( self::ORDERS, $types, true ) ) {
			$out['orders'] = array();

			// A page at a time, dropping WooCommerce's object cache between
			// pages: a store's whole order history does not fit in one request's
			// memory as objects.
			for ( $page = 1; ; $page++ ) {
				$ids = self::order_ids( $page );

				foreach ( $ids as $order_id ) {
					$order = wc_get_order( $order_id );

					if ( ! $order instanceof \WC_Order ) {
						continue;
					}

					$out['orders'][] = self::order_record( $order );

					if ( $order->get_customer_id() > 0 ) {
						$customer_ids[] = $order->get_customer_id();
					}
				}

				if ( count( $ids ) < self::PAGE ) {
					break;
				}

				wp_cache_flush_runtime();
			}
		}

		if ( in_array( self::CUSTOMERS, $types, true ) ) {
			$customer_ids = array_merge( $customer_ids, get_users( array( 'role' => 'customer', 'fields' => 'ID' ) ) ); // phpcs:ignore WordPress.Arrays.ArrayDeclarationSpacing.AssociativeArrayFound -- one inline argument list.
		}

		if ( in_array( self::CUSTOMERS, $types, true ) || array() !== $customer_ids ) {
			// An order's customer travels with it even when "Customers" is
			// unticked: an order whose account is missing loses its history page.
			$out['customers'] = array();

			foreach ( array_unique( array_map( 'intval', $customer_ids ) ) as $user_id ) {
				$record = self::customer_record( $user_id );

				if ( null !== $record ) {
					$out['customers'][] = $record;
				}
			}
		}

		return $out;
	}

	/**
	 * One page of order ids, any status, oldest first.
	 *
	 * @since 0.1.0
	 *
	 * @param int $page Page, from 1.
	 * @return int[]
	 */
	private static function order_ids( int $page ): array {
		return array_map(
			'intval',
			(array) wc_get_orders(
				array(
					'type'    => 'shop_order',
					'status'  => array_keys( wc_get_order_statuses() ),
					'limit'   => self::PAGE,
					'paged'   => $page,
					'orderby' => 'ID',
					'order'   => 'ASC',
					'return'  => 'ids',
				)
			)
		);
	}

	/**
	 * One order, its items, refunds and notes.
	 *
	 * @since 0.1.0
	 *
	 * @param \WC_Order $order The order.
	 * @return array<string,mixed>
	 */
	private static function order_record( \WC_Order $order ): array {
		$props = array();

		foreach ( self::ORDER_PROPS as $prop ) {
			$props[ $prop ] = $order->{"get_$prop"}( 'edit' );
		}

		$refunds = array();

		foreach ( $order->get_refunds() as $refund ) {
			$refunds[] = array(
				'id'               => $refund->get_id(),
				'amount'           => $refund->get_amount( 'edit' ),
				'reason'           => $refund->get_reason( 'edit' ),
				'refunded_by'      => $refund->get_refunded_by( 'edit' ),
				'refunded_payment' => $refund->get_refunded_payment( 'edit' ),
				'date_created'     => self::timestamp( $refund->get_date_created( 'edit' ) ),
				'items'            => self::items( $refund ),
			);
		}

		$notes = array();

		foreach ( wc_get_order_notes( array( 'order_id' => $order->get_id() ) ) as $note ) {
			$notes[] = array(
				'content'       => $note->content,
				'customer_note' => (bool) $note->customer_note,
				'added_by'      => $note->added_by,
				'date_created'  => self::timestamp( $note->date_created ),
			);
		}

		return array(
			'id'          => $order->get_id(),
			'customer_id' => $order->get_customer_id( 'edit' ),
			'props'       => $props,
			'dates'       => array_combine(
				self::DATE_PROPS,
				array_map(
					static function ( $prop ) use ( $order ) {
						return self::timestamp( $order->{"get_$prop"}( 'edit' ) );
					},
					self::DATE_PROPS
				)
			),
			'billing'     => $order->get_address( 'billing' ),
			'shipping'    => $order->get_address( 'shipping' ),
			'meta'        => self::meta( $order ),
			'items'       => self::items( $order ),
			'refunds'     => $refunds,
			'notes'       => $notes,
		);
	}

	/**
	 * Every item of an order or refund, by type.
	 *
	 * @since 0.1.0
	 *
	 * @param \WC_Abstract_Order $order Order or refund.
	 * @return array<int,array<string,mixed>>
	 */
	private static function items( \WC_Abstract_Order $order ): array {
		$out = array();

		foreach ( $order->get_items( array_keys( self::ITEM_CLASSES ) ) as $item ) {
			$props = $item->get_data();

			unset( $props['id'], $props['order_id'], $props['meta_data'] );

			$out[] = array(
				'id'    => $item->get_id(),
				'type'  => $item->get_type(),
				'props' => $props,
				'meta'  => self::meta( $item ),
			);
		}

		return $out;
	}

	/**
	 * Custom meta of an order or item, as key/value pairs.
	 *
	 * @since 0.1.0
	 *
	 * @param \WC_Data $data Order, refund or item.
	 * @return array<int,array{key:string,value:mixed}>
	 */
	private static function meta( \WC_Data $data ): array {
		$out = array();

		foreach ( $data->get_meta_data() as $meta ) {
			$out[] = array(
				'key'   => (string) $meta->key,
				'value' => $meta->value,
			);
		}

		return $out;
	}

	/**
	 * A customer: the account, its profile and its addresses. No password.
	 *
	 * @since 0.1.0
	 * @since 0.3.0 The account fields come from Account_Importer.
	 *
	 * @param int $user_id User id.
	 * @return array<string,mixed>|null Null when the user is gone.
	 */
	private static function customer_record( int $user_id ): ?array {
		$record = Account_Importer::export( $user_id );

		if ( null === $record ) {
			return null;
		}

		$customer = new \WC_Customer( $user_id );

		return array_merge(
			$record,
			array(
				'billing'   => $customer->get_billing( 'edit' ),
				'shipping'  => $customer->get_shipping( 'edit' ),
				'is_paying' => $customer->get_is_paying_customer( 'edit' ),
			)
		);
	}

	/**
	 * A WC_DateTime as a timestamp, or null.
	 *
	 * @since 0.1.0
	 *
	 * @param mixed $date Date object or nothing.
	 * @return int|null
	 */
	private static function timestamp( $date ): ?int {
		return $date instanceof \DateTimeInterface ? $date->getTimestamp() : null;
	}

	// ------------------------------------------------------------------ import.

	/**
	 * How many objects an import would create.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $payload The package payload.
	 * @return int
	 */
	public static function preview( array $payload ): int {
		return count( (array) ( $payload['orders'] ?? array() ) ) + count( (array) ( $payload['customers'] ?? array() ) );
	}

	/**
	 * Write customers, then orders.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $payload The package payload.
	 * @param Id_Map              $map     Complete id map.
	 * @param Restore_Point       $restore Restore point.
	 * @param Report              $report  Outcome report.
	 * @return void
	 */
	public static function import( array $payload, Id_Map $map, Restore_Point $restore, Report $report ): void {
		if ( ! class_exists( '\\WC_Order' ) ) {
			return;
		}

		foreach ( (array) ( $payload['customers'] ?? array() ) as $record ) {
			if ( is_array( $record ) ) {
				self::import_customer( $record, $map, $restore, $report );
			}
		}

		$source = isset( $payload['source'] ) ? (string) $payload['source'] : '';

		foreach ( (array) ( $payload['orders'] ?? array() ) as $record ) {
			if ( is_array( $record ) ) {
				self::import_order( $record, $source, $map, $restore, $report );
			}
		}
	}

	/**
	 * Match a customer by email, or create the account.
	 *
	 * An existing account is never changed: the person may already shop here.
	 *
	 * @since 0.1.0
	 * @since 0.3.0 Matches and creates the account through Account_Importer.
	 *
	 * @param array<string,mixed> $record  Customer record.
	 * @param Id_Map              $map     Id map.
	 * @param Restore_Point       $restore Restore point.
	 * @param Report              $report  Outcome report.
	 * @return void
	 */
	private static function import_customer( array $record, Id_Map $map, Restore_Point $restore, Report $report ): void {
		$account = Account_Importer::resolve( $record, 'customer', self::KIND_CUSTOMER, $map, $restore, $report );

		if ( Account_Importer::MATCHED === $account['status'] ) {
			$report->add_skipped();
		}

		if ( Account_Importer::CREATED !== $account['status'] ) {
			return;
		}

		$customer = new \WC_Customer( $account['user_id'] );

		foreach ( array( 'billing', 'shipping' ) as $type ) {
			self::set_address( $customer, $type, (array) ( $record[ $type ] ?? array() ) );
		}

		$customer->set_is_paying_customer( ! empty( $record['is_paying'] ) );
		$customer->save();

		$report->add_created();
	}

	/**
	 * Create one order with its items, refunds and notes.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $record  Order record.
	 * @param string              $source  Source site URL.
	 * @param Id_Map              $map     Id map.
	 * @param Restore_Point       $restore Restore point.
	 * @param Report              $report  Outcome report.
	 * @return void
	 */
	private static function import_order( array $record, string $source, Id_Map $map, Restore_Point $restore, Report $report ): void {
		$old_id = (int) ( $record['id'] ?? 0 );
		$marker = $source . '#' . $old_id;
		$label  = sprintf(
			/* translators: %d: order number on the source site. */
			__( 'Order #%d', 'transtrix' ),
			$old_id
		);

		$existing = wc_get_orders(
			array(
				'type'       => 'shop_order',
				'status'     => array_keys( wc_get_order_statuses() ),
				'limit'      => 1,
				'return'     => 'ids',
				'meta_key'   => self::SOURCE_META, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- one marker lookup, limit 1, idempotent re-import
				'meta_value' => $marker, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value -- one indexed marker lookup, limit 1.
			)
		);

		if ( array() !== (array) $existing ) {
			$map->add( self::KIND_ORDER, $old_id, (int) current( (array) $existing ) );
			$report->add_skipped();
			return;
		}

		try {
			$order = new \WC_Order();

			// Already happened on the source site: do not reduce stock or count
			// coupon uses again when the status is set below.
			$order->set_order_stock_reduced( true );
			$order->set_recorded_coupon_usage_counts( true );

			self::set_props( $order, (array) ( $record['props'] ?? array() ) );
			self::set_dates( $order, (array) ( $record['dates'] ?? array() ) );

			foreach ( array( 'billing', 'shipping' ) as $type ) {
				self::set_address( $order, $type, (array) ( $record[ $type ] ?? array() ) );
			}

			$customer = (int) ( $record['customer_id'] ?? 0 );
			$order->set_customer_id( $customer > 0 ? (int) $map->get( 'user', $customer ) : 0 ); // An unmapped customer is null, which casts to a guest order.

			self::add_meta( $order, (array) ( $record['meta'] ?? array() ) );
			$order->update_meta_data( self::SOURCE_META, $marker );

			$items      = array();
			$unresolved = self::add_items( $order, (array) ( $record['items'] ?? array() ), $map, $items );

			// Totals stay as recorded. Recalculating would apply this site's
			// tax rules and prices to a purchase made under the source's.
			$order->save();
		} catch ( \Exception $e ) {
			$report->add_failure( $label, $e->getMessage() );
			return;
		}

		$restore->record_created_object( self::KIND_ORDER, $order->get_id() );

		// After the lines are saved: WooCommerce 11.4 adds each line saved
		// on an order marked as counted to the product's sales.
		$order->get_data_store()->set_recorded_sales( $order, true );
		$map->add( self::KIND_ORDER, $old_id, $order->get_id() );
		$report->add_created();

		// WooCommerce does this when the status changes, which set_props() kept quiet.
		if ( $order->has_status( array( 'processing', 'completed' ) ) ) {
			wc_downloadable_product_permissions( $order->get_id() );
		}

		if ( $unresolved > 0 ) {
			$report->add_warning(
				$label,
				sprintf(
					/* translators: %d: number of order lines. */
					_n( '%d line refers to a product that was not in this package, so it keeps its name and price but links to no product.', '%d lines refer to products that were not in this package, so they keep their names and prices but link to no product.', $unresolved, 'transtrix' ),
					$unresolved
				)
			);
		}

		foreach ( (array) ( $record['refunds'] ?? array() ) as $refund ) {
			if ( is_array( $refund ) ) {
				self::import_refund( $order, $refund, $items, $map, $restore, $report, $label );
			}
		}

		foreach ( (array) ( $record['notes'] ?? array() ) as $note ) {
			if ( is_array( $note ) ) {
				self::import_note( $order, $note );
			}
		}
	}

	/**
	 * Recreate one refund as a record. No money moves and nothing is restocked.
	 *
	 * @since 0.1.0
	 *
	 * @param \WC_Order                 $order   The new parent order.
	 * @param array<string,mixed>       $record  Refund record.
	 * @param array<int,\WC_Order_Item> $items Saved items of the order, by source item id.
	 * @param Id_Map                    $map     Id map.
	 * @param Restore_Point             $restore Restore point.
	 * @param Report                    $report  Outcome report.
	 * @param string                    $label   Order label for the report.
	 * @return void
	 */
	private static function import_refund( \WC_Order $order, array $record, array $items, Id_Map $map, Restore_Point $restore, Report $report, string $label ): void {
		try {
			$refund = new \WC_Order_Refund();
			$refund->set_parent_id( $order->get_id() );
			$refund->set_currency( $order->get_currency() );
			$refund->set_amount( (string) ( $record['amount'] ?? '0' ) );
			$refund->set_total( -1 * (float) ( $record['amount'] ?? 0 ) );
			$refund->set_reason( (string) ( $record['reason'] ?? '' ) );
			$refund->set_refunded_payment( ! empty( $record['refunded_payment'] ) );

			$by = (int) ( $record['refunded_by'] ?? 0 );
			$refund->set_refunded_by( $by > 0 ? (int) $map->get( 'user', $by ) : 0 );

			if ( ! empty( $record['date_created'] ) ) {
				$refund->set_date_created( (int) $record['date_created'] );
			}

			$lines = (array) ( $record['items'] ?? array() );

			// Which line of the order each refund line gives back, by that line's id here.
			foreach ( $lines as $index => $line ) {
				foreach ( (array) ( $line['meta'] ?? array() ) as $key => $pair ) {
					if ( '_refunded_item_id' === ( $pair['key'] ?? '' ) ) {
						$item = $items[ (int) $pair['value'] ] ?? null;

						$lines[ $index ]['meta'][ $key ]['value'] = null === $item ? 0 : $item->get_id();
					}
				}
			}

			self::add_items( $refund, $lines, $map );
			$refund->save();
		} catch ( \Exception $e ) {
			$report->add_warning( $label, $e->getMessage() );
			return;
		}

		$restore->record_created_object( self::KIND_ORDER, $refund->get_id() );
	}

	/**
	 * Recreate one order note with its original date and author.
	 *
	 * @since 0.1.0
	 *
	 * @param \WC_Order           $order  The new order.
	 * @param array<string,mixed> $record Note record.
	 * @return void
	 */
	private static function import_note( \WC_Order $order, array $record ): void {
		$comment_id = $order->add_order_note( (string) ( $record['content'] ?? '' ), ! empty( $record['customer_note'] ) ? 1 : 0 );

		if ( ! $comment_id ) {
			return;
		}

		$update = array( 'comment_ID' => (int) $comment_id );

		if ( ! empty( $record['date_created'] ) ) {
			$update['comment_date_gmt'] = gmdate( 'Y-m-d H:i:s', (int) $record['date_created'] );
			$update['comment_date']     = get_date_from_gmt( $update['comment_date_gmt'] );
		}

		if ( ! empty( $record['added_by'] ) && 'system' !== $record['added_by'] ) {
			$update['comment_author'] = (string) $record['added_by'];
		}

		wp_update_comment( $update );
	}

	/**
	 * Add items to an order or refund, products remapped.
	 *
	 * @since 0.1.0
	 *
	 * @param \WC_Abstract_Order             $order The order or refund.
	 * @param array<int,array<string,mixed>> $items Item records.
	 * @param Id_Map                         $map   Id map.
	 * @param array<int,\WC_Order_Item>      $added Filled with the items added, by source item id.
	 * @return int Line items whose product is not on this site.
	 */
	private static function add_items( \WC_Abstract_Order $order, array $items, Id_Map $map, array &$added = array() ): int {
		$unresolved = 0;

		foreach ( $items as $record ) {
			$type  = (string) ( $record['type'] ?? '' );
			$class = self::ITEM_CLASSES[ $type ] ?? '';

			if ( '' === $class || ! class_exists( $class ) ) {
				continue;
			}

			$props = (array) ( $record['props'] ?? array() );

			if ( 'line_item' === $type ) {
				foreach ( array( 'product_id', 'variation_id' ) as $key ) {
					$old = (int) ( $props[ $key ] ?? 0 );

					// Never keep a source id: on this site it is some other post.
					$props[ $key ] = $old > 0 ? (int) $map->get( 'post', $old ) : 0;

					if ( 'product_id' === $key && $old > 0 && 0 === $props[ $key ] ) {
						++$unresolved;
					}
				}
			}

			$item = new $class();
			$item->set_props( $props );
			self::add_meta( $item, (array) ( $record['meta'] ?? array() ) );
			$order->add_item( $item );

			if ( ! empty( $record['id'] ) ) {
				$added[ (int) $record['id'] ] = $item;
			}
		}

		return $unresolved;
	}

	/**
	 * Set plain props through their setters, skipping any WooCommerce lacks.
	 *
	 * @since 0.1.0
	 * @since 1.0.0 The status is set as a fact, not as a change: a change refunds a "refunded" order again, gives back coupon uses and calls gateways.
	 *
	 * @param \WC_Order           $order The order.
	 * @param array<string,mixed> $props Prop => value.
	 * @return void
	 */
	private static function set_props( \WC_Order $order, array $props ): void {
		if ( isset( $props['status'] ) ) {
			// WooCommerce records a transition, and checks the status exists, only on an object it regards as read.
			$order->set_object_read( false );
			$order->set_status( wc_is_order_status( 'wc-' . $props['status'] ) ? (string) $props['status'] : 'pending' );
			$order->set_object_read( true );
			unset( $props['status'] );
		}

		foreach ( self::ORDER_PROPS as $prop ) {
			if ( array_key_exists( $prop, $props ) && is_callable( array( $order, "set_$prop" ) ) ) {
				$order->{"set_$prop"}( $props[ $prop ] );
			}
		}
	}

	/**
	 * Set dates after status, so saving does not stamp them with "now".
	 *
	 * @since 0.1.0
	 *
	 * @param \WC_Order           $order The order.
	 * @param array<string,mixed> $dates Prop => timestamp.
	 * @return void
	 */
	private static function set_dates( \WC_Order $order, array $dates ): void {
		foreach ( self::DATE_PROPS as $prop ) {
			if ( ! empty( $dates[ $prop ] ) ) {
				$order->{"set_$prop"}( (int) $dates[ $prop ] );
			}
		}
	}

	/**
	 * Set a billing or shipping address field by field.
	 *
	 * @since 0.1.0
	 *
	 * @param \WC_Order|\WC_Customer $record  Order or customer.
	 * @param string                 $type    'billing' or 'shipping'.
	 * @param array<string,mixed>    $address Field => value.
	 * @return void
	 */
	private static function set_address( $record, string $type, array $address ): void {
		foreach ( $address as $field => $value ) {
			$setter = 'set_' . $type . '_' . sanitize_key( (string) $field );

			if ( is_callable( array( $record, $setter ) ) ) {
				$record->{$setter}( $value );
			}
		}
	}

	/**
	 * Add meta pairs.
	 *
	 * @since 0.1.0
	 *
	 * @param \WC_Data                       $data Order or item.
	 * @param array<int,array<string,mixed>> $meta Meta pairs.
	 * @return void
	 */
	private static function add_meta( \WC_Data $data, array $meta ): void {
		foreach ( $meta as $pair ) {
			if ( isset( $pair['key'] ) && '' !== (string) $pair['key'] && self::SOURCE_META !== $pair['key'] ) {
				$data->add_meta_data( (string) $pair['key'], $pair['value'] ?? '', false );
			}
		}
	}

	// ---------------------------------------------------------------- rollback.

	/**
	 * Delete orders, refunds or customers this import created.
	 *
	 * @since 0.1.0
	 * @since 0.3.0 Accounts are undone through Account_Importer.
	 *
	 * @param string $kind KIND_ORDER or KIND_CUSTOMER.
	 * @param int[]  $ids  Ids, newest first.
	 * @return int How many were deleted.
	 */
	public static function rollback( string $kind, array $ids ): int {
		$deleted = 0;

		if ( self::KIND_ORDER === $kind && function_exists( 'wc_get_order' ) ) {
			foreach ( $ids as $id ) {
				$order = wc_get_order( $id );

				// The import counted neither, so deleting must not take them off.
				if ( $order instanceof \WC_Order ) {
					$order->set_recorded_sales( false );
					$order->set_recorded_coupon_usage_counts( false );
					$order->save();
				}

				if ( $order && $order->delete( true ) ) {
					++$deleted;
				}
			}
		}

		if ( self::KIND_CUSTOMER === $kind ) {
			$deleted += Account_Importer::rollback( $ids, 'customer', array( __CLASS__, 'has_orders' ) );
		}

		return $deleted;
	}

	/**
	 * Whether an account has an order in any status.
	 *
	 * @since 0.3.0
	 *
	 * @param int $user_id User id.
	 * @return bool
	 */
	public static function has_orders( int $user_id ): bool {
		return function_exists( 'wc_get_orders' ) && array() !== (array) wc_get_orders(
			array(
				'customer_id' => $user_id,
				'limit'       => 1,
				'return'      => 'ids',
				'status'      => array_keys( wc_get_order_statuses() ),
			)
		);
	}

	/**
	 * Counts for the module card.
	 *
	 * @since 0.1.0
	 *
	 * @return array<string,int>
	 */
	public static function counts(): array {
		$orders = 0;

		if ( function_exists( 'wc_orders_count' ) ) {
			foreach ( array_keys( wc_get_order_statuses() ) as $status ) {
				$orders += (int) wc_orders_count( $status );
			}
		}

		$users = count_users();

		return array(
			self::ORDERS    => $orders,
			self::CUSTOMERS => (int) ( $users['avail_roles']['customer'] ?? 0 ),
		);
	}
}
