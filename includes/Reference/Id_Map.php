<?php
/**
 * Old id to new id mapping.
 *
 * @package Transtrix
 */

namespace Transtrix\Reference;

defined( 'ABSPATH' ) || exit;

/**
 * Maps source-site ids to destination-site ids, bucketed by object type.
 *
 * Bucketing matters: post 5 and term 5 are different objects. A flat map would
 * rewrite one into the other, which is the exact bug this class exists to stop.
 *
 * @since 0.1.0
 */
class Id_Map {

	/**
	 * Buckets of old id => new id, keyed by object type.
	 *
	 * @var array<string,array<int,int>>
	 */
	private $map = array();

	/**
	 * Record a mapping.
	 *
	 * @since 0.1.0
	 *
	 * @param string $object_type Bucket, for example 'post' or 'term'.
	 * @param int    $old         Source-site id.
	 * @param int    $new_id      Destination-site id.
	 * @return void
	 */
	public function add( string $object_type, int $old, int $new_id ): void {
		$this->map[ $object_type ][ $old ] = $new_id;
	}

	/**
	 * Look up a mapping.
	 *
	 * @since 0.1.0
	 *
	 * @param string $object_type Bucket.
	 * @param int    $old         Source-site id.
	 * @return int|null Null when unmapped.
	 */
	public function get( string $object_type, int $old ): ?int {
		return isset( $this->map[ $object_type ][ $old ] ) ? $this->map[ $object_type ][ $old ] : null;
	}

	/**
	 * Whether a mapping exists.
	 *
	 * @since 0.1.0
	 *
	 * @param string $object_type Bucket.
	 * @param int    $old         Source-site id.
	 * @return bool
	 */
	public function has( string $object_type, int $old ): bool {
		return isset( $this->map[ $object_type ][ $old ] );
	}

	/**
	 * Number of mappings in a bucket.
	 *
	 * @since 0.1.0
	 *
	 * @param string $object_type Bucket.
	 * @return int
	 */
	public function count( string $object_type ): int {
		return isset( $this->map[ $object_type ] ) ? count( $this->map[ $object_type ] ) : 0;
	}

	/**
	 * Every mapping, so a stepped import can carry the map to its next request.
	 *
	 * @since 0.2.0
	 *
	 * @return array<string,array<int,int>>
	 */
	public function to_array(): array {
		return $this->map;
	}

	/**
	 * Rebuild a map saved with to_array().
	 *
	 * @since 0.2.0
	 *
	 * @param array<string,array<int,int>> $saved Saved mappings.
	 * @return self
	 */
	public static function from_array( array $saved ): self {
		$map = new self();

		foreach ( $saved as $object_type => $pairs ) {
			foreach ( (array) $pairs as $old => $new_id ) {
				$map->add( (string) $object_type, (int) $old, (int) $new_id );
			}
		}

		return $map;
	}
}
