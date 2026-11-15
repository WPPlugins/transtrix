<?php
/**
 * Reading and writing EDD table rows as plain arrays.
 *
 * @package Transtrix
 */

namespace Transtrix\Modules\EDD;

use Transtrix\Reference\Id_Map;

defined( 'ABSPATH' ) || exit;

/**
 * The few shapes customers and orders share: a row's columns, a list of rows,
 * every meta value, and notes.
 *
 * @since 0.3.0
 */
class EDD_Rows {

	/**
	 * Note columns carried; object_id and object_type are set on import.
	 */
	const NOTE_COLUMNS = array( 'user_id', 'content', 'date_created', 'date_modified' );

	/**
	 * Named columns of one row.
	 *
	 * @since 0.3.0
	 *
	 * @param object   $row     An EDD row object.
	 * @param string[] $columns Column names.
	 * @return array<string,mixed>
	 */
	public static function columns( $row, array $columns ): array {
		$out = array();

		foreach ( $columns as $column ) {
			$out[ $column ] = $row->{$column};
		}

		return $out;
	}

	/**
	 * Named columns of each row, keeping the source id.
	 *
	 * @since 0.3.0
	 *
	 * @param object[] $rows    EDD row objects.
	 * @param string[] $columns Column names.
	 * @return array<int,array<string,mixed>>
	 */
	public static function list_of( array $rows, array $columns ): array {
		$out = array();

		foreach ( $rows as $row ) {
			$out[] = array( 'id' => (int) $row->id ) + self::columns( $row, $columns );
		}

		return $out;
	}

	/**
	 * Every meta value of one object, unserialized, minus the excluded keys.
	 *
	 * @since 0.3.0
	 *
	 * @param array<string,mixed> $meta     What get_metadata() returned for the object.
	 * @param string[]            $excluded Keys, or prefixes ending in `*`, never carried.
	 * @return array<string,array<int,mixed>>
	 */
	public static function meta( array $meta, array $excluded = array() ): array {
		$out = array();

		foreach ( $meta as $key => $values ) {
			if ( ! self::is_excluded( (string) $key, $excluded ) ) {
				$out[ (string) $key ] = array_map( 'maybe_unserialize', (array) $values );
			}
		}

		return $out;
	}

	/**
	 * Whether a key is excluded by name or by `prefix*`.
	 *
	 * @since 0.3.0
	 *
	 * @param string   $key      Meta key.
	 * @param string[] $excluded Keys and prefixes.
	 * @return bool
	 */
	private static function is_excluded( string $key, array $excluded ): bool {
		foreach ( $excluded as $rule ) {
			if ( $rule === $key || ( '*' === substr( $rule, -1 ) && 0 === strpos( $key, substr( $rule, 0, -1 ) ) ) ) {
				return true;
			}
		}

		return false;
	}

	/**
	 * Notes on one object, oldest first.
	 *
	 * @since 0.3.0
	 *
	 * @param string $type Object type: 'order' or 'customer'.
	 * @param int    $id   Object id.
	 * @return array<int,array<string,mixed>>
	 */
	public static function notes( string $type, int $id ): array {
		return self::list_of(
			(array) edd_get_notes(
				array(
					'object_type' => $type,
					'object_id'   => $id,
					'number'      => 999,
					'orderby'     => 'id',
					'order'       => 'ASC',
				)
			),
			self::NOTE_COLUMNS
		);
	}

	/**
	 * Recreate notes on an object, authors remapped.
	 *
	 * @since 0.3.0
	 *
	 * @param array<int,mixed> $notes Note records.
	 * @param string           $type  Object type.
	 * @param int              $id    New object id.
	 * @param Id_Map           $map   Id map.
	 * @return void
	 */
	public static function add_notes( array $notes, string $type, int $id, Id_Map $map ): void {
		foreach ( $notes as $note ) {
			$note   = array_intersect_key( (array) $note, array_flip( self::NOTE_COLUMNS ) );
			$author = (int) ( $note['user_id'] ?? 0 );

			// An author who did not come along is shown as the system, not as
			// whoever has their old id here.
			$note['user_id']     = $author > 0 ? (int) $map->get( 'user', $author ) : 0;
			$note['object_type'] = $type;
			$note['object_id']   = $id;

			edd_add_note( $note );
		}
	}

	/**
	 * Delete every note on an object.
	 *
	 * @since 0.3.0
	 *
	 * @param string $type Object type.
	 * @param int    $id   Object id.
	 * @return void
	 */
	public static function delete_notes( string $type, int $id ): void {
		foreach ( self::notes( $type, $id ) as $note ) {
			edd_delete_note( (int) $note['id'] );
		}
	}
}
