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
 *
 * An id with no mapping is taken out and reported as unresolved. Left in, it
 * would point at whatever holds that number on this site: someone else's page,
 * the wrong trip on a booking. A single reference becomes 0, a list loses the
 * entry, and a limit (Reference_Hint::limits()) keeps an id that matches
 * nothing. An id that may be a plain local key rather than a reference
 * (Reference_Hint::reports_unresolved()) is left exactly as it was.
 *
 * @since 0.1.0
 */
class Reference_Walker {

	/**
	 * An id nothing has, for a limit whose target is not on this site.
	 */
	const NOWHERE = PHP_INT_MAX;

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
	 * Whether the ids are this site's own, so one the map lacks may still be right.
	 *
	 * @var bool
	 */
	private $own_ids;

	/**
	 * Constructor.
	 *
	 * @since 0.3.0
	 * @since 1.0.0 Added `$own_ids`.
	 *
	 * @param array<string,int> $urls    Source attachment URL => source attachment id.
	 * @param bool              $own_ids Keep an id the map lacks when this site has it.
	 */
	public function __construct( array $urls = array(), bool $own_ids = false ) {
		$this->urls    = $urls;
		$this->own_ids = $own_ids;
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
			return Hint_Path::map_values(
				$value,
				function ( $item ) use ( $hint, $map ) {
					return $this->walk( $item, $hint, $map );
				}
			);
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
			$id = $this->remap( (int) $value, $hint, $map );

			return (int) $value === $id ? $value : (string) $id;
		}

		if ( $hint->is_suffixed() && 1 === preg_match( '/^(\d+)(_\d+)$/', $value, $parts ) ) {
			$id = $this->remap( (int) $parts[1], $hint, $map );

			return 0 === $id ? '0' : $id . $parts[2];
		}

		// A comma-separated list of ids, which is how more than one plugin
		// denormalises a relationship. Only ever reached under a list hint, so
		// an ordinary comma-separated string is never touched.
		if ( $hint->is_list() && 1 === preg_match( '/^\d+(,\d+)+$/', $value ) ) {
			$remapped = array();

			foreach ( explode( ',', $value ) as $id ) {
				$remapped[] = $this->remap( (int) $id, $hint, $map );
			}

			return implode( ',', array_filter( $remapped ) );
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

		$new = $this->remap( (int) $this->urls[ $url ], $hint, $map );

		if ( 0 === $new ) {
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

		if ( null === $new && $this->own_ids && ( 0 === strpos( $bucket, Reference_Hint::TYPE_TERM ) ? get_term( $id ) instanceof \WP_Term : null !== get_post( $id ) ) ) {
			return $id;
		}

		if ( null === $new ) {
			$this->unresolved[] = $id;

			if ( ! $hint->reports_unresolved() ) {
				return $id;
			}

			return $hint->limits() ? self::NOWHERE : 0;
		}

		return $new;
	}
}
