<?php
/**
 * Recursive reference rewriter.
 *
 * @package Transtrix
 */

namespace Transtrix\Reference;

defined( 'ABSPATH' ) || exit;

/**
 * Walks a meta value of any shape and rewrites the ids it contains.
 *
 * Handles scalars, arrays at any depth, serialized strings and JSON strings.
 * An id with no mapping is left exactly as it was and reported as unresolved:
 * a visible broken reference is recoverable, a silently zeroed one is not, and
 * the dry-run screen is built on that list.
 *
 * @since 0.1.0
 */
class Reference_Walker {

	/**
	 * Ids encountered that had no mapping, collected during a single rewrite.
	 *
	 * @var int[]
	 */
	private $unresolved = array();

	/**
	 * Source attachment URL => source attachment id, for attachment_url hints.
	 *
	 * @var array<string,int>
	 */
	private $urls;

	/**
	 * Constructor.
	 *
	 * @since 0.3.0
	 *
	 * @param array<string,int> $urls Source attachment URL => source attachment id.
	 */
	public function __construct( array $urls = array() ) {
		$this->urls = $urls;
	}

	/**
	 * Rewrite every id inside a value.
	 *
	 * @since 0.1.0
	 *
	 * @param mixed          $value The meta value, any shape.
	 * @param Reference_Hint $hint  What kind of reference this key holds.
	 * @param Id_Map         $map   The id map.
	 * @return array{value:mixed,unresolved:int[]}
	 */
	public function rewrite( $value, Reference_Hint $hint, Id_Map $map ): array {
		$this->unresolved = array();

		$rewritten = $this->walk( $value, $hint, $map );

		return array(
			'value'      => $rewritten,
			'unresolved' => array_values( array_unique( $this->unresolved ) ),
		);
	}

	/**
	 * Recursive worker.
	 *
	 * @since 0.1.0
	 * @since 0.3.0 Hands attachment URL hints to remap_url().
	 *
	 * @param mixed          $value Current node.
	 * @param Reference_Hint $hint  Reference hint.
	 * @param Id_Map         $map   The id map.
	 * @return mixed
	 */
	private function walk( $value, Reference_Hint $hint, Id_Map $map ) {
		if ( is_array( $value ) ) {
			foreach ( $value as $key => $item ) {
				$value[ $key ] = $this->walk( $item, $hint, $map );
			}
			return $value;
		}

		if ( Reference_Hint::TYPE_ATTACHMENT_URL === $hint->type() ) {
			return is_string( $value ) ? $this->remap_url( $value, $hint, $map ) : $value;
		}

		if ( is_int( $value ) ) {
			return $this->remap( $value, $hint, $map );
		}

		if ( is_string( $value ) ) {
			return $this->walk_string( $value, $hint, $map );
		}

		// Objects, floats, booleans and null carry no ids we can safely touch.
		return $value;
	}

	/**
	 * Handle the three string shapes: serialized, JSON, plain numeric.
	 *
	 * @since 0.1.0
	 * @since 0.3.0 Reads `<id>_<number>` under a suffixed hint.
	 *
	 * @param string         $value Current node.
	 * @param Reference_Hint $hint  Reference hint.
	 * @param Id_Map         $map   The id map.
	 * @return string
	 */
	private function walk_string( string $value, Reference_Hint $hint, Id_Map $map ): string {
		if ( is_serialized( $value ) ) {
			$unserialized = unserialize( $value, array( 'allowed_classes' => false ) ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.serialize_unserialize -- allowed_classes is false; serialized values are rewritten in place.

			// A serialized scalar is not worth re-serializing round-trip risk for.
			if ( is_array( $unserialized ) ) {
				return maybe_serialize( $this->walk( $unserialized, $hint, $map ) );
			}

			return $value;
		}

		$first = substr( ltrim( $value ), 0, 1 );

		if ( '[' === $first || '{' === $first ) {
			$decoded = json_decode( $value, true );

			if ( is_array( $decoded ) && JSON_ERROR_NONE === json_last_error() ) {
				$encoded = wp_json_encode( $this->walk( $decoded, $hint, $map ) );

				if ( is_string( $encoded ) ) {
					return $encoded;
				}
			}

			return $value;
		}

		// A plain numeric string is an id stored as text, which is the common case.
		if ( '' !== $value && ctype_digit( $value ) ) {
			return (string) $this->remap( (int) $value, $hint, $map );
		}

		if ( $hint->is_suffixed() && 1 === preg_match( '/^(\d+)(_\d+)$/', $value, $parts ) ) {
			return $this->remap( (int) $parts[1], $hint, $map ) . $parts[2];
		}

		// A comma-separated list of ids, which is how more than one plugin
		// denormalises a relationship. Only ever reached under a list hint, so
		// an ordinary comma-separated string is never touched.
		if ( $hint->is_list() && 1 === preg_match( '/^\d+(,\d+)+$/', $value ) ) {
			$remapped = array();

			foreach ( explode( ',', $value ) as $id ) {
				$remapped[] = $this->remap( (int) $id, $hint, $map );
			}

			return implode( ',', $remapped );
		}

		return $value;
	}

	/**
	 * Point a source attachment URL at the imported attachment's URL.
	 *
	 * A URL the package carries no attachment for (an external file, a path
	 * typed by hand) is not a reference and is left alone.
	 *
	 * @since 0.3.0
	 *
	 * @param string         $url  Source-site URL.
	 * @param Reference_Hint $hint Reference hint.
	 * @param Id_Map         $map  The id map.
	 * @return string
	 */
	private function remap_url( string $url, Reference_Hint $hint, Id_Map $map ): string {
		if ( ! isset( $this->urls[ $url ] ) ) {
			return $url;
		}

		$old = (int) $this->urls[ $url ];
		$new = $this->remap( $old, $hint, $map );

		if ( $new === $old && ! $map->has( $hint->map_bucket(), $old ) ) {
			return $url;
		}

		$new_url = wp_get_attachment_url( $new );

		return is_string( $new_url ) && '' !== $new_url ? $new_url : $url;
	}

	/**
	 * Translate one id, recording it when the map has no entry.
	 *
	 * @since 0.1.0
	 *
	 * @param int            $id   Source-site id.
	 * @param Reference_Hint $hint Reference hint.
	 * @param Id_Map         $map  The id map.
	 * @return int
	 */
	private function remap( int $id, Reference_Hint $hint, Id_Map $map ): int {
		if ( $id <= 0 ) {
			return $id;
		}

		$bucket = $hint->map_bucket();
		$new    = $map->get( $bucket, $id );

		if ( null === $new ) {
			$this->unresolved[] = $id;
			return $id;
		}

		return $new;
	}
}
