<?php
/**
 * Addressing a reference inside a larger meta value.
 *
 * @package Transtrix
 */

namespace Transtrix\Reference;

defined( 'ABSPATH' ) || exit;

/**
 * A hint key may name a path, not just a meta key.
 *
 * Plugins keep unrelated things in one meta array: WP Travel Engine stores a
 * coupon's restricted trip ids next to its discount value and usage limit.
 * Rewriting the whole value would send the discount through the id map, so a
 * hint has to be able to say "only this path". `*` matches every element,
 * which is how a list of rows each holding an id is addressed, and `{}` names
 * the *keys* of a map rather than its values — WP Travel Engine prices a
 * package as `prices => { <term id> => 450 }`, so the id that has to be
 * remapped is the array key and nothing in the value is an id at all.
 *
 * @since 0.1.0
 */
class Hint_Path {

	/**
	 * Path segment naming the keys of a map instead of its values.
	 */
	const KEYS = '{}';

	/**
	 * Path segment naming only the integer-keyed values of an array.
	 *
	 * For a list that shares its array with named flags, such as a gallery
	 * stored as `{ enable: '1', 0: 12, 1: 15 }`: `*` would read the flag's '1'
	 * as attachment id 1.
	 */
	const INDEXED = '#';

	/**
	 * Split a hint key into its meta key and the path inside the value.
	 *
	 * @since 0.1.0
	 *
	 * @param string $hint_key For example 'wp_travel_engine_setting.map.image_url'.
	 * @return array{key:string,segments:string[]}
	 */
	public static function split( string $hint_key ): array {
		$parts = explode( '.', $hint_key );
		$key   = (string) array_shift( $parts );

		return array(
			'key'      => $key,
			'segments' => $parts,
		);
	}

	/**
	 * Whether a meta key is the one a hint's key names.
	 *
	 * A `#` in the hint's key stands for a row number, so one hint reaches every
	 * row of a list stored as separate meta keys: Advanced Custom Fields keeps a
	 * repeater's third image at `slides_2_image`, addressed as `slides_#_image`.
	 *
	 * @since 0.4.0
	 *
	 * @param string $hint_key Meta key part of a hint, as split() returns it.
	 * @param string $meta_key Meta key on a post.
	 * @return bool
	 */
	public static function matches( string $hint_key, string $meta_key ): bool {
		if ( false === strpos( $hint_key, self::INDEXED ) ) {
			return $hint_key === $meta_key;
		}

		static $patterns = array();

		if ( ! isset( $patterns[ $hint_key ] ) ) {
			$patterns[ $hint_key ] = '/^' . str_replace( '\\' . self::INDEXED, '\d+', preg_quote( $hint_key, '/' ) ) . '$/';
		}

		return 1 === preg_match( $patterns[ $hint_key ], $meta_key );
	}

	/**
	 * Rewrite the keys of a map, preserving order and each key's value.
	 *
	 * A key is a scalar, so the callback receives it alone. Two source keys can
	 * map onto one local id — the same term already existing under two slugs —
	 * and the last one wins, which is what merging two rows onto one term means.
	 *
	 * @since 0.1.0
	 *
	 * @param mixed    $value    The map whose keys are ids.
	 * @param string[] $segments Remaining path, applied to each value.
	 * @param callable $apply    Callback receiving each key.
	 * @return mixed The map with its keys rewritten.
	 */
	private static function rewrite_keys( $value, array $segments, callable $apply ) {
		if ( ! is_array( $value ) ) {
			return $value;
		}

		$rewritten = array();

		foreach ( $value as $key => $item ) {
			$new_key = $apply( $key );

			// A key that names nothing here keeps its number: what counts is the value beside it.
			if ( is_array( $new_key ) || is_object( $new_key ) || self::is_dropped( $key, $new_key ) ) {
				$new_key = $key;
			}

			$rewritten[ is_int( $key ) ? (int) $new_key : (string) $new_key ] =
				array() === $segments ? $item : self::rewrite_at( $item, $segments, $apply );
		}

		return $rewritten;
	}

	/**
	 * Apply a callback to the value at a path, leaving everything else alone.
	 *
	 * @since 0.1.0
	 *
	 * @param mixed    $value    The whole meta value.
	 * @param string[] $segments Path segments; empty means the whole value.
	 * @param callable $apply    Receives the leaf value, returns its replacement.
	 * @return mixed The value with the leaf replaced.
	 */
	public static function rewrite_at( $value, array $segments, callable $apply ) {
		if ( array() === $segments ) {
			return $apply( $value );
		}

		if ( ! is_array( $value ) ) {
			return $value;
		}

		$segment = array_shift( $segments );

		if ( self::KEYS === $segment ) {
			return self::rewrite_keys( $value, $segments, $apply );
		}

		if ( '*' === $segment || self::INDEXED === $segment ) {
			return self::map_values(
				$value,
				static function ( $item, $key ) use ( $segment, $segments, $apply ) {
					return self::INDEXED === $segment && ! is_int( $key ) ? $item : self::rewrite_at( $item, $segments, $apply );
				}
			);
		}

		if ( ! array_key_exists( $segment, $value ) ) {
			return $value;
		}

		$value[ $segment ] = self::rewrite_at( $value[ $segment ], $segments, $apply );

		return $value;
	}

	/**
	 * Rewrite each value of an array, leaving out the ids that came back as 0.
	 *
	 * A list stays a list: it is numbered again when an entry goes.
	 *
	 * @since 1.0.0
	 *
	 * @param array<int|string,mixed> $values The array.
	 * @param callable                $apply  Receives each value and its key, returns the replacement.
	 * @return array<int|string,mixed>
	 */
	public static function map_values( array $values, callable $apply ): array {
		$mapped = array();

		foreach ( $values as $key => $item ) {
			$new = $apply( $item, $key );

			if ( ! self::is_dropped( $item, $new ) ) {
				$mapped[ $key ] = $new;
			}
		}

		return count( $mapped ) < count( $values ) && array_keys( $values ) === range( 0, count( $values ) - 1 ) ? array_values( $mapped ) : $mapped;
	}

	/**
	 * Whether a rewrite took an id out: there was one, and now there is 0.
	 *
	 * @since 1.0.0
	 *
	 * @param mixed $before Value before.
	 * @param mixed $after  Value after.
	 * @return bool
	 */
	private static function is_dropped( $before, $after ): bool {
		return null === $after ? null !== $before : ( 0 === $after || '0' === $after ) && 0 !== $before && '0' !== $before;
	}

	/**
	 * Every integer id found at a path.
	 *
	 * Used by the exporter to pull in the media a post references.
	 *
	 * @since 0.1.0
	 * @since 0.3.0 Takes $suffixed.
	 *
	 * @param mixed    $value    The whole meta value.
	 * @param string[] $segments Path segments; empty means the whole value.
	 * @param bool     $suffixed Also read `<id>_<number>` strings.
	 * @return int[]
	 */
	public static function collect_at( $value, array $segments, bool $suffixed = false ): array {
		$found = array();

		self::rewrite_at(
			$value,
			$segments,
			static function ( $leaf ) use ( &$found, $suffixed ) {
				$found = array_merge( $found, self::ids_in( $leaf, $suffixed ) );

				return $leaf;
			}
		);

		return array_values( array_unique( $found ) );
	}

	/**
	 * Every integer id inside a value, whatever shape it is in.
	 *
	 * @since 0.1.0
	 * @since 0.3.0 Takes $suffixed.
	 *
	 * @param mixed $value    Any value.
	 * @param bool  $suffixed Also read `<id>_<number>` strings, as the id.
	 * @return int[]
	 */
	public static function ids_in( $value, bool $suffixed = false ): array {
		if ( is_string( $value ) && is_serialized( $value ) ) {
			$value = unserialize( $value, array( 'allowed_classes' => false ) ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.serialize_unserialize -- allowed_classes is false; serialized values are rewritten in place.
		}

		if ( is_array( $value ) ) {
			$ids = array();

			foreach ( $value as $item ) {
				$ids = array_merge( $ids, self::ids_in( $item, $suffixed ) );
			}

			return $ids;
		}

		if ( is_int( $value ) && $value > 0 ) {
			return array( $value );
		}

		if ( ! is_string( $value ) || '' === $value ) {
			return array();
		}

		if ( ctype_digit( $value ) ) {
			return array( (int) $value );
		}

		if ( 1 === preg_match( '/^\d+(,\d+)+$/', $value ) ) {
			return array_map( 'intval', explode( ',', $value ) );
		}

		if ( $suffixed && 1 === preg_match( '/^(\d+)_\d+$/', $value, $parts ) ) {
			return array( (int) $parts[1] );
		}

		return array();
	}
}
