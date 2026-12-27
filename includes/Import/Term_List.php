<?php
/**
 * The terms an import creates, in the order it creates them.
 *
 * @package Transtrix
 */

namespace Transtrix\Import;

defined( 'ABSPATH' ) || exit;

/**
 * Merges the package's own term list with the terms on post records.
 *
 * Pure: no WordPress calls, so the ordering rules are unit tested.
 *
 * @since 1.0.0
 */
final class Term_List {

	/**
	 * Every term once, parents before children.
	 *
	 * The standalone list is read first, so an entry carrying meta wins over
	 * the same term on a post record. A term whose parent is not in the list
	 * stays where it is: the parent may already exist on the target site.
	 *
	 * @since 1.0.0
	 *
	 * @param array<int,mixed> $standalone Entries from `terms.json`.
	 * @param array<int,mixed> $posts      Post records, each with a `terms` map.
	 * @return array<int,array<string,mixed>>
	 */
	public static function build( array $standalone, array $posts ): array {
		$unique = array();

		foreach ( $standalone as $term ) {
			if ( is_array( $term ) && isset( $term['taxonomy'] ) ) {
				self::keep( $unique, (string) $term['taxonomy'], $term );
			}
		}

		foreach ( $posts as $record ) {
			$taxonomies = is_array( $record ) && isset( $record['terms'] ) && is_array( $record['terms'] ) ? $record['terms'] : array();

			foreach ( $taxonomies as $taxonomy => $terms ) {
				foreach ( (array) $terms as $term ) {
					if ( is_array( $term ) ) {
						self::keep( $unique, (string) $taxonomy, array( 'taxonomy' => (string) $taxonomy ) + $term );
					}
				}
			}
		}

		$ordered = array();
		$visited = array();

		foreach ( array_keys( $unique ) as $key ) {
			self::visit( $key, $unique, $visited, $ordered );
		}

		return $ordered;
	}

	/**
	 * Remember a term the first time its taxonomy and slug are seen.
	 *
	 * @since 1.0.0
	 *
	 * @param array<string,array<string,mixed>> $unique   Terms so far, by taxonomy and slug.
	 * @param string                            $taxonomy Taxonomy name.
	 * @param array<string,mixed>               $term     One term entry.
	 * @return void
	 */
	private static function keep( array &$unique, string $taxonomy, array $term ): void {
		$slug = isset( $term['slug'] ) ? (string) $term['slug'] : '';

		if ( '' === $taxonomy || '' === $slug ) {
			return;
		}

		$key = $taxonomy . '|' . $slug;

		if ( ! isset( $unique[ $key ] ) ) {
			$term['taxonomy'] = $taxonomy;
			$unique[ $key ]   = $term;
		}
	}

	/**
	 * Depth-first: a term's parent is emitted before the term.
	 *
	 * @since 1.0.0
	 *
	 * @param string                            $key     Taxonomy and slug.
	 * @param array<string,array<string,mixed>> $unique  Every term.
	 * @param array<string,bool>                $visited Keys already emitted or in progress.
	 * @param array<int,array<string,mixed>>    $ordered Output.
	 * @return void
	 */
	private static function visit( string $key, array $unique, array &$visited, array &$ordered ): void {
		if ( isset( $visited[ $key ] ) ) {
			return;
		}

		$visited[ $key ] = true;
		$term            = $unique[ $key ];
		$parent          = isset( $term['parent_slug'] ) ? (string) $term['parent_slug'] : '';
		$parent_key      = $term['taxonomy'] . '|' . $parent;

		if ( '' !== $parent && isset( $unique[ $parent_key ] ) ) {
			self::visit( $parent_key, $unique, $visited, $ordered );
		}

		$ordered[] = $term;
	}
}
