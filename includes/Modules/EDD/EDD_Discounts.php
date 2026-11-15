<?php
/**
 * Easy Digital Downloads discount codes.
 *
 * @package Transtrix
 */

namespace Transtrix\Modules\EDD;

use Transtrix\Import\Restore_Point;
use Transtrix\Reference\Id_Map;
use Transtrix\Reference\Reference_Hint;
use Transtrix\Reference\Reference_Walker;
use Transtrix\Result\Report;

defined( 'ABSPATH' ) || exit;

/**
 * Discount codes, read and written through EDD's discount functions.
 *
 * They live in EDD's adjustments table, not in posts, so they travel in the
 * module payload. A code the target already has is kept as it is.
 *
 * @since 0.3.0
 */
class EDD_Discounts {

	/**
	 * Payload type slug, restore-point kind and id-map bucket.
	 */
	const KIND = 'edd_discount';

	/**
	 * Discounts read per query on export.
	 */
	const PAGE = 100;

	/**
	 * Columns carried as they are. `type` is always 'discount' and is not one.
	 */
	const COLUMNS = array(
		'name',
		'code',
		'status',
		'scope',
		'amount_type',
		'amount',
		'description',
		'max_uses',
		'use_count',
		'once_per_customer',
		'min_charge_amount',
		'start_date',
		'end_date',
		'date_created',
		'date_modified',
	);

	/**
	 * Meta keys holding `"<download id>"` or `"<download id>_<price id>"`, one row per value.
	 */
	const PRODUCT_META = array( 'product_requirement', 'excluded_product' );

	/**
	 * Discount codes in any status: the listed ones, or all when $ids is null.
	 *
	 * @since 0.3.0
	 *
	 * @param int[]|null $ids Discount ids, or null for every code.
	 * @return array<int,array<string,mixed>>
	 */
	public static function export( ?array $ids = null ): array {
		if ( ! function_exists( 'edd_get_discounts' ) || array() === $ids ) {
			return array();
		}

		$out = array();

		for ( $offset = 0; ; $offset += self::PAGE ) {
			$args = array(
				'number'         => self::PAGE,
				'offset'         => $offset,
				'orderby'        => 'id',
				'order'          => 'ASC',
				// Archived codes too: an order may still name one.
				'status__not_in' => array(),
			);

			if ( null !== $ids ) {
				$args['id__in'] = array_values( array_unique( array_map( 'intval', $ids ) ) );
			}

			$discounts = (array) edd_get_discounts( $args );

			foreach ( $discounts as $discount ) {
				$out[] = self::record( $discount );
			}

			if ( count( $discounts ) < self::PAGE ) {
				break;
			}
		}

		return $out;
	}

	/**
	 * One discount and all its meta.
	 *
	 * @since 0.3.0
	 *
	 * @param \EDD_Discount $discount The discount.
	 * @return array<string,mixed>
	 */
	private static function record( $discount ): array {
		$columns = array();

		foreach ( self::COLUMNS as $column ) {
			$columns[ $column ] = $discount->{$column};
		}

		$meta = array();

		foreach ( (array) edd_get_adjustment_meta( (int) $discount->id ) as $key => $values ) {
			$meta[ (string) $key ] = array_map( 'maybe_unserialize', (array) $values );
		}

		return array(
			'id'      => (int) $discount->id,
			'columns' => $columns,
			'meta'    => $meta,
		);
	}

	/**
	 * Match each discount by code, or create it with its downloads remapped.
	 *
	 * @since 0.3.0
	 *
	 * @param array<int,mixed> $records Discount records.
	 * @param Id_Map           $map     Complete id map.
	 * @param Restore_Point    $restore Restore point.
	 * @param Report           $report  Outcome report.
	 * @return void
	 */
	public static function import( array $records, Id_Map $map, Restore_Point $restore, Report $report ): void {
		if ( ! function_exists( 'edd_add_discount' ) ) {
			return;
		}

		foreach ( $records as $record ) {
			if ( is_array( $record ) ) {
				self::import_one( $record, $map, $restore, $report );
			}
		}
	}

	/**
	 * Import one discount.
	 *
	 * @since 0.3.0
	 *
	 * @param array<string,mixed> $record  Discount record.
	 * @param Id_Map              $map     Id map.
	 * @param Restore_Point       $restore Restore point.
	 * @param Report              $report  Outcome report.
	 * @return void
	 */
	private static function import_one( array $record, Id_Map $map, Restore_Point $restore, Report $report ): void {
		$old_id  = (int) ( $record['id'] ?? 0 );
		$columns = array_intersect_key( (array) ( $record['columns'] ?? array() ), array_flip( self::COLUMNS ) );
		$code    = (string) ( $columns['code'] ?? '' );

		if ( '' === $code ) {
			return;
		}

		$existing = edd_get_discount_by( 'code', $code );

		if ( $existing ) {
			// The code is already in use here, maybe with other terms.
			// Changing it would change what shoppers on this site pay.
			$map->add( self::KIND, $old_id, (int) $existing->id );
			$report->add_skipped();
			return;
		}

		$label = sprintf(
			/* translators: %s: discount code. */
			__( 'Discount code %s', 'transtrix' ),
			$code
		);

		$meta    = (array) ( $record['meta'] ?? array() );
		$dropped = array();

		foreach ( self::PRODUCT_META as $key ) {
			$meta[ $key ] = self::remap_each( (array) ( $meta[ $key ] ?? array() ), 'post^', $map, $dropped );
		}

		if ( isset( $meta['categories'] ) ) {
			$meta['categories'] = array_map(
				static function ( $ids ) use ( $map, &$dropped ) {
					return self::remap_each( (array) $ids, 'term:download_category', $map, $dropped );
				},
				(array) $meta['categories']
			);
		}

		$columns['type'] = 'discount';
		$new_id          = edd_add_discount( $columns );

		if ( ! $new_id ) {
			$report->add_failure( $label, __( 'Easy Digital Downloads could not save this discount code.', 'transtrix' ) );
			return;
		}

		$restore->record_created_object( self::KIND, (int) $new_id );
		$map->add( self::KIND, $old_id, (int) $new_id );

		foreach ( $meta as $key => $values ) {
			foreach ( (array) $values as $value ) {
				edd_add_adjustment_meta( (int) $new_id, (string) $key, $value );
			}
		}

		$report->add_created();

		if ( array() !== $dropped ) {
			// A source id kept as it is would point at some other download here.
			$report->add_warning(
				$label,
				sprintf(
					/* translators: %s: comma-separated ids. */
					__( 'Some downloads or categories this code is limited to were not in the package, so those limits were removed: %s', 'transtrix' ),
					implode( ', ', array_unique( $dropped ) )
				)
			);
		}
	}

	/**
	 * Remap each value, leaving out any whose id has no match here.
	 *
	 * @since 0.3.0
	 *
	 * @param array<int,mixed> $values   Ids, or `<id>_<price id>` strings.
	 * @param string           $notation Hint notation.
	 * @param Id_Map           $map      Id map.
	 * @param int[]            $dropped  Ids left out, appended to.
	 * @return array<int,mixed>
	 */
	private static function remap_each( array $values, string $notation, Id_Map $map, array &$dropped ): array {
		$walker = new Reference_Walker();
		$hint   = Reference_Hint::from( $notation );
		$kept   = array();

		foreach ( $values as $value ) {
			$rewritten = $walker->rewrite( $value, $hint, $map );

			if ( array() === $rewritten['unresolved'] ) {
				$kept[] = $rewritten['value'];
			} else {
				$dropped = array_merge( $dropped, $rewritten['unresolved'] );
			}
		}

		return $kept;
	}

	/**
	 * Delete discounts this import created.
	 *
	 * @since 0.3.0
	 *
	 * @param int[] $ids Ids, newest first.
	 * @return int How many were deleted.
	 */
	public static function rollback( array $ids ): int {
		$deleted = 0;

		if ( ! function_exists( 'edd_delete_adjustment' ) ) {
			return 0;
		}

		foreach ( $ids as $id ) {
			// Kept once an order here names it: deleting it would leave that
			// order's discount line pointing at nothing.
			if ( edd_count_order_adjustments( array( 'type' => 'discount', 'type_id' => (int) $id ) ) > 0 ) { // phpcs:ignore WordPress.Arrays.ArrayDeclarationSpacing.AssociativeArrayFound -- one inline argument list.
				continue;
			}

			// Not edd_delete_discount(): it refuses any code with uses, and an
			// imported code arrives with the uses it had on the source site.
			if ( edd_delete_adjustment( (int) $id ) ) {
				++$deleted;
			}
		}

		return $deleted;
	}

	/**
	 * How many discount codes exist here, any status.
	 *
	 * @since 0.3.0
	 *
	 * @return int
	 */
	public static function count(): int {
		return function_exists( 'edd_get_discount_count' ) ? (int) edd_get_discount_count() : 0;
	}
}
