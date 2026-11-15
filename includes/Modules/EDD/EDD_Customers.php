<?php
/**
 * Easy Digital Downloads customers.
 *
 * @package Transtrix
 */

namespace Transtrix\Modules\EDD;

use Transtrix\Import\Account_Importer;
use Transtrix\Import\Restore_Point;
use Transtrix\Reference\Id_Map;
use Transtrix\Result\Report;

defined( 'ABSPATH' ) || exit;

/**
 * Customers with their email addresses, addresses, meta, notes and the
 * WordPress account they log in with, read and written through EDD's
 * customer functions.
 *
 * A customer the target already knows, by any of their email addresses, is
 * kept as it is: they may already buy here.
 *
 * @since 0.3.0
 */
class EDD_Customers {

	/**
	 * Payload type slug, restore-point kind and id-map bucket.
	 */
	const KIND = 'edd_customer';

	/**
	 * Restore-point kind for WordPress accounts this import created.
	 */
	const KIND_ACCOUNT = 'edd_account';

	/**
	 * Role EDD gives a buyer who registers.
	 */
	const ROLE = 'subscriber';

	/**
	 * Customers read per query on export.
	 */
	const PAGE = 100;

	/**
	 * Columns carried. purchase_value and purchase_count are derived and rebuilt.
	 */
	const COLUMNS = array( 'email', 'name', 'status', 'date_created', 'date_modified' );

	/**
	 * Address columns carried.
	 */
	const ADDRESS_COLUMNS = array( 'is_primary', 'type', 'status', 'name', 'address', 'address2', 'city', 'region', 'postal_code', 'country', 'date_created', 'date_modified' );

	/**
	 * Email address columns carried.
	 */
	const EMAIL_COLUMNS = array( 'type', 'status', 'email', 'date_created', 'date_modified' );

	/**
	 * Customer meta that is a payment gateway's record, never exported (A6).
	 */
	const GATEWAY_META = array( '_edd_stripe_customer_id*' );

	/**
	 * Customers, by id: the listed ones, or all when $ids is null.
	 *
	 * @since 0.3.0
	 *
	 * @param int[]|null $ids Customer ids, or null for every customer.
	 * @return array<int,array<string,mixed>>
	 */
	public static function export( ?array $ids ): array {
		if ( ! function_exists( 'edd_get_customers' ) || array() === $ids ) {
			return array();
		}

		$out = array();

		for ( $offset = 0; ; $offset += self::PAGE ) {
			$args = array(
				'number'  => self::PAGE,
				'offset'  => $offset,
				'orderby' => 'id',
				'order'   => 'ASC',
			);

			if ( null !== $ids ) {
				$args['id__in'] = array_values( array_unique( array_map( 'intval', $ids ) ) );
			}

			$customers = (array) edd_get_customers( $args );

			foreach ( $customers as $customer ) {
				$out[] = self::record( $customer );
			}

			if ( count( $customers ) < self::PAGE ) {
				break;
			}

			wp_cache_flush_runtime();
		}

		return $out;
	}

	/**
	 * One customer and everything that belongs to it.
	 *
	 * @since 0.3.0
	 *
	 * @param \EDD_Customer $customer The customer.
	 * @return array<string,mixed>
	 */
	private static function record( $customer ): array {
		$id = (int) $customer->id;

		return array(
			'id'        => $id,
			'user_id'   => (int) $customer->user_id,
			'columns'   => EDD_Rows::columns( $customer, self::COLUMNS ),
			'emails'    => EDD_Rows::list_of( (array) edd_get_customer_email_addresses( array( 'customer_id' => $id, 'number' => 999 ) ), self::EMAIL_COLUMNS ), // phpcs:ignore WordPress.Arrays.ArrayDeclarationSpacing.AssociativeArrayFound -- one inline argument list.
			'addresses' => EDD_Rows::list_of( (array) edd_get_customer_addresses( array( 'customer_id' => $id, 'number' => 999 ) ), self::ADDRESS_COLUMNS ), // phpcs:ignore WordPress.Arrays.ArrayDeclarationSpacing.AssociativeArrayFound -- one inline argument list.
			'meta'      => EDD_Rows::meta( (array) edd_get_customer_meta( $id ), self::GATEWAY_META ),
			'notes'     => EDD_Rows::notes( 'customer', $id ),
			'account'   => $customer->user_id > 0 ? Account_Importer::export( (int) $customer->user_id ) : null,
		);
	}

	/**
	 * Match or create each customer.
	 *
	 * @since 0.3.0
	 *
	 * @param array<int,mixed> $records Customer records.
	 * @param Id_Map           $map     Id map.
	 * @param Restore_Point    $restore Restore point.
	 * @param Report           $report  Outcome report.
	 * @return void
	 */
	public static function import( array $records, Id_Map $map, Restore_Point $restore, Report $report ): void {
		if ( ! function_exists( 'edd_add_customer' ) ) {
			return;
		}

		foreach ( $records as $record ) {
			if ( is_array( $record ) ) {
				self::import_one( $record, $map, $restore, $report );
			}
		}
	}

	/**
	 * Import one customer.
	 *
	 * @since 0.3.0
	 *
	 * @param array<string,mixed> $record  Customer record.
	 * @param Id_Map              $map     Id map.
	 * @param Restore_Point       $restore Restore point.
	 * @param Report              $report  Outcome report.
	 * @return void
	 */
	private static function import_one( array $record, Id_Map $map, Restore_Point $restore, Report $report ): void {
		$old_id  = (int) ( $record['id'] ?? 0 );
		$columns = array_intersect_key( (array) ( $record['columns'] ?? array() ), array_flip( self::COLUMNS ) );
		$emails  = array_merge( array( (string) ( $columns['email'] ?? '' ) ), wp_list_pluck( (array) ( $record['emails'] ?? array() ), 'email' ) );

		foreach ( array_filter( array_map( 'sanitize_email', $emails ) ) as $email ) {
			$existing = edd_get_customer_by( 'email', $email );

			if ( $existing ) {
				$map->add( self::KIND, $old_id, (int) $existing->id );

				if ( (int) $existing->user_id > 0 && ! empty( $record['user_id'] ) ) {
					$map->add( 'user', (int) $record['user_id'], (int) $existing->user_id );
				}

				$report->add_skipped();
				return;
			}
		}

		$user_id = 0;

		if ( is_array( $record['account'] ?? null ) ) {
			$user_id = Account_Importer::resolve( $record['account'], self::ROLE, self::KIND_ACCOUNT, $map, $restore, $report )['user_id'];
		}

		// user_id is set here, never later: changing it afterwards makes EDD
		// rewrite the customer's email and every one of their orders.
		$new_id = edd_add_customer(
			array_merge(
				$columns,
				array(
					'user_id'        => $user_id,
					'purchase_value' => 0,
					'purchase_count' => 0,
				)
			)
		);

		if ( ! $new_id ) {
			$report->add_failure( (string) ( $columns['email'] ?? $old_id ), __( 'Easy Digital Downloads could not save this customer.', 'transtrix' ) );
			return;
		}

		$restore->record_created_object( self::KIND, (int) $new_id );
		$map->add( self::KIND, $old_id, (int) $new_id );

		// EDD added the primary email itself, and skips a duplicate of it.
		foreach ( (array) ( $record['emails'] ?? array() ) as $email ) {
			edd_add_customer_email_address( array_merge( array_intersect_key( (array) $email, array_flip( self::EMAIL_COLUMNS ) ), array( 'customer_id' => (int) $new_id ) ) );
		}

		foreach ( (array) ( $record['addresses'] ?? array() ) as $address ) {
			edd_add_customer_address( array_merge( array_intersect_key( (array) $address, array_flip( self::ADDRESS_COLUMNS ) ), array( 'customer_id' => (int) $new_id ) ) );
		}

		foreach ( (array) ( $record['meta'] ?? array() ) as $key => $values ) {
			foreach ( (array) $values as $value ) {
				edd_add_customer_meta( (int) $new_id, (string) $key, $value );
			}
		}

		EDD_Rows::add_notes( (array) ( $record['notes'] ?? array() ), 'customer', (int) $new_id, $map );

		$report->add_created();
	}

	/**
	 * Delete customers this import created, unless an order here names them.
	 *
	 * @since 0.3.0
	 *
	 * @param int[] $ids Ids, newest first.
	 * @return int How many were deleted.
	 */
	public static function rollback( array $ids ): int {
		$deleted = 0;

		foreach ( $ids as $id ) {
			// An order placed here since the import belongs to this customer now.
			if ( edd_count_orders( array( 'customer_id' => (int) $id ) ) > 0 ) { // phpcs:ignore WordPress.Arrays.ArrayDeclarationSpacing.AssociativeArrayFound -- one inline argument list.
				continue;
			}

			// EDD leaves a destroyed customer's notes behind.
			EDD_Rows::delete_notes( 'customer', (int) $id );

			if ( edd_destroy_customer( (int) $id ) ) {
				++$deleted;
			}
		}

		return $deleted;
	}

	/**
	 * Delete WordPress accounts this import created, unless they are in use.
	 *
	 * @since 0.3.0
	 *
	 * @param int[] $ids Account ids, newest first.
	 * @return int How many were deleted.
	 */
	public static function rollback_accounts( array $ids ): int {
		return Account_Importer::rollback(
			$ids,
			self::ROLE,
			static function ( int $user_id ): bool {
				return edd_count_orders( array( 'user_id' => $user_id ) ) > 0; // phpcs:ignore WordPress.Arrays.ArrayDeclarationSpacing.AssociativeArrayFound -- one inline argument list.
			}
		);
	}

	/**
	 * How many customers exist here.
	 *
	 * @since 0.3.0
	 *
	 * @return int
	 */
	public static function count(): int {
		return function_exists( 'edd_count_customers' ) ? (int) edd_count_customers() : 0;
	}
}
