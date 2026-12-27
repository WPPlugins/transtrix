<?php
/**
 * Decides what to do when an incoming record already exists.
 *
 * @package Transtrix
 */

namespace Transtrix\Import;

defined( 'ABSPATH' ) || exit;

/**
 * Decides; never writes.
 *
 * Keeping the decision separate from the write is what lets the dry run report
 * exactly what the real run will do, using the same code path.
 *
 * @since 0.1.0
 */
class Conflict_Resolver {

	const SKIP       = 'skip';
	const UPDATE     = 'update';
	const CREATE_NEW = 'create-new';

	/**
	 * Post meta naming the site and id an imported record of a generic type had.
	 */
	const SOURCE_META = '_transtrix_source';

	/**
	 * The chosen strategy.
	 *
	 * @var string
	 */
	private $strategy;

	/**
	 * Post types matched by source; see match_by_source().
	 *
	 * @var string[]
	 */
	private $generic = array();

	/**
	 * Address of the site the package came from.
	 *
	 * @var string
	 */
	private $source = '';

	/**
	 * Local posts already matched with a record, as a lookup.
	 *
	 * @var array<int,bool>
	 */
	private $taken = array();

	/**
	 * Constructor.
	 *
	 * @since 0.1.0
	 *
	 * @param string $strategy One of skip, update, create-new.
	 */
	public function __construct( string $strategy = self::SKIP ) {
		$this->strategy = in_array( $strategy, self::strategies(), true ) ? $strategy : self::SKIP;
	}

	/**
	 * The strategies a caller may pass.
	 *
	 * @since 0.1.0
	 *
	 * @return string[]
	 */
	public static function strategies(): array {
		return array( self::SKIP, self::UPDATE, self::CREATE_NEW );
	}

	/**
	 * The strategy in force.
	 *
	 * @since 0.1.0
	 *
	 * @return string
	 */
	public function strategy(): string {
		return $this->strategy;
	}

	/**
	 * Decide what happens to one incoming post record.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $record One post record from the package.
	 * @return array{action:string,existing_id:int} Action is create, update or skip.
	 */
	public function resolve( array $record ): array {
		$existing = $this->find_existing( $record );

		// An import that stopped before pass 3 left it without its address: finish it.
		if ( 0 === $existing && ! empty( $record['post_parent'] ) && self::CREATE_NEW !== $this->strategy && self::is_pathed( (string) ( $record['post_type'] ?? 'post' ) ) ) {
			$existing = $this->find_marked( $this->origin( $record ), (string) $record['post_type'] );

			if ( $existing > 0 ) {
				return array(
					'action'      => 'update',
					'existing_id' => $existing,
				);
			}
		}

		if ( 0 === $existing ) {
			return array(
				'action'      => 'create',
				'existing_id' => 0,
			);
		}

		if ( self::CREATE_NEW === $this->strategy ) {
			return array(
				'action'      => 'create',
				'existing_id' => 0,
			);
		}

		if ( self::UPDATE === $this->strategy ) {
			return array(
				'action'      => 'update',
				'existing_id' => $existing,
			);
		}

		return array(
			'action'      => 'skip',
			'existing_id' => $existing,
		);
	}

	/**
	 * Say which types to recognise by where a record came from, not by its slug.
	 *
	 * @since 1.0.0
	 *
	 * @param string[] $post_types Module::generic_slug_types().
	 * @param string   $source     Address of the site the package came from.
	 * @return void
	 */
	public function match_by_source( array $post_types, string $source ): void {
		$this->generic = $post_types;
		$this->source  = $source;
	}

	/**
	 * Rule a local post out for the records still to come.
	 *
	 * One local post answers for one record. Without this, the second of two
	 * records that look alike would be taken for the first, just imported.
	 *
	 * @since 1.0.0
	 *
	 * @param int $post_id Local post id a record was matched with or imported as.
	 * @return void
	 */
	public function take( int $post_id ): void {
		$this->taken[ $post_id ] = true;
	}

	/**
	 * The marker value an imported record of a generic type is found again by.
	 *
	 * @since 1.0.0
	 *
	 * @param array<string,mixed> $record One post record.
	 * @return string Empty when the record's slug identifies it.
	 */
	public function marker( array $record ): string {
		return in_array( (string) ( $record['post_type'] ?? '' ), $this->generic, true ) ? $this->origin( $record ) : '';
	}

	/**
	 * Where a record came from: its site and its id there.
	 *
	 * @since 1.0.0
	 *
	 * @param array<string,mixed> $record One post record.
	 * @return string
	 */
	public function origin( array $record ): string {
		return $this->source . '#' . (int) ( $record['id'] ?? 0 );
	}

	/**
	 * The newest untaken post of a type carrying a marker.
	 *
	 * @since 1.0.0
	 *
	 * @param string $marker    Value of SOURCE_META.
	 * @param string $post_type Post type.
	 * @return int Local post id, or 0.
	 */
	private function find_marked( string $marker, string $post_type ): int {
		global $wpdb;

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- a query filter must not hide an existing post; nothing to cache.
		return (int) current( $this->available( (array) $wpdb->get_col( $wpdb->prepare( "SELECT p.ID FROM {$wpdb->posts} p INNER JOIN {$wpdb->postmeta} m ON m.post_id = p.ID WHERE m.meta_key = %s AND m.meta_value = %s AND p.post_type = %s AND p.post_status NOT IN ( 'trash', 'auto-draft' ) ORDER BY p.ID DESC", self::SOURCE_META, $marker, $post_type ) ) ) );
	}

	/**
	 * Whether a type's items are told apart by their place in the tree.
	 *
	 * /about/team and /services/team share a slug and are two pages.
	 *
	 * @since 1.0.0
	 *
	 * @param string $post_type Post type.
	 * @return bool
	 */
	public static function is_pathed( string $post_type ): bool {
		return is_post_type_hierarchical( $post_type ) && is_post_type_viewable( $post_type );
	}

	/**
	 * Find the local post matching an incoming record.
	 *
	 * Slug plus post type, because ids do not survive a move between sites and
	 * a title is not unique.
	 *
	 * A draft has no slug — WordPress assigns one on publish — so a record with
	 * an empty slug falls back to an exact title match inside the post type.
	 * Without the fallback every re-import creates another copy of every draft.
	 *
	 * @since 0.1.0
	 * @since 1.0.0 Matches generic types by source and pages by path, and never one local post twice.
	 *
	 * @param array<string,mixed> $record One post record.
	 * @return int Local post id, or 0.
	 */
	private function find_existing( array $record ): int {
		$post_type = isset( $record['post_type'] ) ? (string) $record['post_type'] : 'post';
		$slug      = isset( $record['post_name'] ) ? (string) $record['post_name'] : '';
		$title     = isset( $record['post_title'] ) ? (string) $record['post_title'] : '';

		if ( '' !== $this->marker( $record ) ) {
			return $this->find_by_source( $record, $post_type, $title );
		}

		if ( '' === $slug ) {
			return '' === $title ? 0 : (int) current( $this->find_by( 'post_title', $title, $post_type ) );
		}

		$found = $this->find_by( 'post_name', $slug, $post_type );
		$path  = isset( $record['post_path'] ) ? (string) $record['post_path'] : '';

		if ( '' === $path || ! self::is_pathed( $post_type ) ) {
			return (int) current( $found );
		}

		foreach ( $found as $post_id ) {
			if ( get_page_uri( $post_id ) === $path ) {
				return $post_id;
			}
		}

		// Its parent did not travel, so an earlier import left it without one.
		if ( ! empty( $record['parent_missing'] ) ) {
			foreach ( $found as $post_id ) {
				if ( 0 === (int) get_post_field( 'post_parent', $post_id ) ) {
					return $post_id;
				}
			}
		}

		return 0;
	}

	/**
	 * Find a record whose slug says nothing: by its marker, else by title and exact date.
	 *
	 * The date is for what an import before the marker existed brought in, and
	 * for a copy of the same site; a marked post is some
	 * other record. To the second, with the same title, is the same record.
	 *
	 * @since 1.0.0
	 *
	 * @param array<string,mixed> $record    One post record.
	 * @param string              $post_type The record's post type.
	 * @param string              $title     The record's title.
	 * @return int Local post id, or 0.
	 */
	private function find_by_source( array $record, string $post_type, string $title ): int {
		global $wpdb;

		$marked = $this->find_marked( $this->marker( $record ), $post_type );
		$found  = array();
		$date   = (string) ( $record['post_date_gmt'] ?? '' );

		if ( $marked > 0 ) {
			return $marked;
		}

		if ( '' !== $title && '' !== $date && '0000-00-00 00:00:00' !== $date ) {
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- a query filter must not hide an existing post; nothing to cache.
			$found = $wpdb->get_col( $wpdb->prepare( "SELECT p.ID FROM {$wpdb->posts} p LEFT JOIN {$wpdb->postmeta} m ON m.post_id = p.ID AND m.meta_key = %s WHERE m.meta_id IS NULL AND p.post_title = %s AND p.post_date_gmt = %s AND p.post_type = %s AND p.post_status NOT IN ( 'trash', 'auto-draft' ) ORDER BY p.ID DESC", self::SOURCE_META, $title, $date, $post_type ) );
		}

		return (int) current( $this->available( (array) $found ) );
	}

	/**
	 * Local posts of a type whose column equals a value, newest first.
	 *
	 * Read from the posts table, not get_posts(): plugins narrow every query on
	 * pre_get_posts (WP Travel Engine's Fixed Departure Dates hides expired
	 * trips everywhere, admin and CLI included), and a post the resolver cannot
	 * see is a post it duplicates — then a rollback deleting that duplicate
	 * takes the original's packages with it. Same reasoning as Object_Query.
	 *
	 * Trash and auto-drafts are not matches, as with get_posts( 'any' ).
	 *
	 * @since 0.1.0
	 * @since 1.0.0 Returns every match no other record has taken.
	 *
	 * @param string $column    post_name or post_title.
	 * @param string $value     Value to match exactly.
	 * @param string $post_type The record's post type.
	 * @return int[]
	 */
	private function find_by( string $column, string $value, string $post_type ): array {
		global $wpdb;

		// A query filter must not hide an existing post, so this reads the table.
		if ( 'post_title' === $column ) {
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- a query WordPress has no API for; nothing to cache.
			$found = $wpdb->get_col( $wpdb->prepare( "SELECT ID FROM {$wpdb->posts} WHERE post_title = %s AND post_type = %s AND post_status NOT IN ( 'trash', 'auto-draft' ) ORDER BY post_date DESC, ID DESC", $value, $post_type ) );
		} else {
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- a query WordPress has no API for; nothing to cache.
			$found = $wpdb->get_col( $wpdb->prepare( "SELECT ID FROM {$wpdb->posts} WHERE post_name = %s AND post_type = %s AND post_status NOT IN ( 'trash', 'auto-draft' ) ORDER BY post_date DESC, ID DESC", $value, $post_type ) );
		}

		return $this->available( (array) $found );
	}

	/**
	 * The posts no other record has taken.
	 *
	 * @since 1.0.0
	 *
	 * @param array<int,int|string> $post_ids Post ids.
	 * @return int[]
	 */
	private function available( array $post_ids ): array {
		return array_values(
			array_filter(
				array_map( 'intval', $post_ids ),
				function ( $post_id ) {
					return ! isset( $this->taken[ $post_id ] );
				}
			)
		);
	}
}
