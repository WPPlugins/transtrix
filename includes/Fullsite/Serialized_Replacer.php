<?php
/**
 * Search and replace that does not destroy serialized data.
 *
 * @package Transtrix
 */

namespace Transtrix\Fullsite;

defined( 'ABSPATH' ) || exit;

/**
 * The routine with the most power to ruin a site quietly.
 *
 * A plain string replace across a database corrupts every serialized value it
 * touches, because PHP records byte lengths inside the serialized form and a
 * replacement of a different length makes those lengths lie. The value does not
 * error — it silently fails to unserialize, and a widget, a theme mod or a set
 * of plugin settings is simply gone. This unpacks, replaces inside the
 * structure, and repacks.
 *
 * Types are preserved deliberately. An image width stored as int 1200 must come
 * back as int 1200 and not as the string "1200", because code downstream does
 * strict comparisons on it.
 *
 * @since 0.1.0
 */
class Serialized_Replacer {

	/**
	 * Replace inside a value of any shape.
	 *
	 * @since 0.1.0
	 *
	 * @param mixed  $value Value to walk.
	 * @param string $from  Needle.
	 * @param string $to    Replacement.
	 * @return mixed The value with replacements applied.
	 */
	public static function replace( $value, string $from, string $to ) {
		return self::replace_all( $value, array( $from => $to ) );
	}

	/**
	 * Replace several needles in one pass.
	 *
	 * One pass, not one call per pair: run in turn, a later pair rewrites what
	 * an earlier one wrote, which turns /wp into /sub/sub/wp when both a site
	 * and its subdirectory install move.
	 *
	 * @since 0.1.0
	 *
	 * @param mixed                $value Value to walk.
	 * @param array<string,string> $pairs Needle => replacement.
	 * @return mixed The value with replacements applied.
	 */
	public static function replace_all( $value, array $pairs ) {
		$pairs = array_filter(
			$pairs,
			static function ( $to, $from ) {
				return '' !== (string) $from && (string) $from !== $to;
			},
			ARRAY_FILTER_USE_BOTH
		);

		if ( array() === $pairs ) {
			return $value;
		}

		return self::walk( $value, $pairs );
	}

	/**
	 * Walk one value.
	 *
	 * @since 0.1.0
	 *
	 * @param mixed                $value Value.
	 * @param array<string,string> $pairs Needle => replacement.
	 * @return mixed
	 */
	private static function walk( $value, array $pairs ) {
		if ( is_array( $value ) ) {
			$out = array();

			foreach ( $value as $key => $item ) {
				$out[ self::walk( $key, $pairs ) ] = self::walk( $item, $pairs );
			}

			return $out;
		}

		if ( is_object( $value ) ) {
			return self::walk_object( $value, $pairs );
		}

		if ( is_string( $value ) ) {
			return self::walk_string( $value, $pairs );
		}

		// Ints, floats, bools and null pass through untouched. Casting them to
		// string here is the bug that turns a width of 1200 into "1200".
		return $value;
	}

	/**
	 * Walk an object's public properties, leaving its class alone.
	 *
	 * @since 0.1.0
	 *
	 * @param object               $value Object.
	 * @param array<string,string> $pairs Needle => replacement.
	 * @return object
	 */
	private static function walk_object( $value, array $pairs ) {
		// An incomplete class is one whose definition is not loaded. Touching
		// its properties would re-serialize it as __PHP_Incomplete_Class and
		// lose the original, so it is left exactly as it was.
		if ( $value instanceof \__PHP_Incomplete_Class ) {
			return $value;
		}

		$clone = clone $value;

		foreach ( get_object_vars( $clone ) as $property => $item ) {
			$clone->$property = self::walk( $item, $pairs );
		}

		return $clone;
	}

	/**
	 * Replace inside a string, unpacking it first when it is serialized.
	 *
	 * @since 0.1.0
	 *
	 * @param string               $value String.
	 * @param array<string,string> $pairs Needle => replacement.
	 * @return string
	 */
	private static function walk_string( string $value, array $pairs ): string {
		// Nothing to replace: leave the bytes alone rather than re-encode them.
		if ( ! self::contains_any( $value, $pairs ) ) {
			return $value;
		}

		if ( is_serialized( $value ) ) {
			// Unserializing is the whole job here — string-replacing inside
			// serialized bytes is the corruption this class exists to prevent —
			// but the input comes from an uploaded archive, so no class is ever
			// instantiated. A value holding objects is left byte-identical.
			$unpacked = @unserialize( $value, array( 'allowed_classes' => false ) ); // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged, WordPress.Security.ValidatedSanitizedInput, WordPress.PHP.DiscouragedPHPFunctions.serialize_unserialize -- allowed_classes is false; serialized values are rewritten in place.

			if ( self::has_object( $unpacked ) ) {
				return $value;
			}

			// False is ambiguous: it is both a failure and a legitimately
			// serialized false. Only the latter is safe to repack, and a value
			// we cannot unpack is returned byte-identical rather than guessed.
			if ( false !== $unpacked || 'b:0;' === $value ) {
				return serialize( self::walk( $unpacked, $pairs ) ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.serialize_serialize -- allowed_classes is false; serialized values are rewritten in place.
			}

			return $value;
		}

		if ( self::is_json_object( $value ) ) {
			$decoded = json_decode( $value, true );

			if ( is_array( $decoded ) && JSON_ERROR_NONE === json_last_error() ) {
				$encoded = wp_json_encode( self::walk( $decoded, $pairs ) );

				if ( false !== $encoded ) {
					return $encoded;
				}
			}
		}

		return strtr( $value, $pairs );
	}

	/**
	 * Whether a string holds any needle, plain or JSON-slashed.
	 *
	 * @since 0.1.0
	 *
	 * @param string               $value String.
	 * @param array<string,string> $pairs Needle => replacement.
	 * @return bool
	 */
	private static function contains_any( string $value, array $pairs ): bool {
		foreach ( array_keys( $pairs ) as $from ) {
			if ( false !== strpos( $value, (string) $from ) || false !== strpos( $value, str_replace( '/', '\\/', (string) $from ) ) ) {
				return true;
			}
		}

		return false;
	}

	/**
	 * Whether a value is or holds an object (always incomplete here).
	 *
	 * @since 0.1.0
	 *
	 * @param mixed $value Unserialized value.
	 * @return bool
	 */
	private static function has_object( $value ): bool {
		if ( is_object( $value ) ) {
			return true;
		}

		if ( is_array( $value ) ) {
			foreach ( $value as $item ) {
				if ( self::has_object( $item ) ) {
					return true;
				}
			}
		}

		return false;
	}

	/**
	 * Whether a string looks like a JSON array or object.
	 *
	 * Elementor and several page builders store their whole layout as JSON with
	 * slashed URLs, which a plain replace mangles in a different way to the
	 * serialized case but just as thoroughly.
	 *
	 * @since 0.1.0
	 *
	 * @param string $value String.
	 * @return bool
	 */
	private static function is_json_object( string $value ): bool {
		$trimmed = ltrim( $value );

		return '' !== $trimmed && ( '{' === $trimmed[0] || '[' === $trimmed[0] );
	}
}
