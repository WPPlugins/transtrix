<?php
/**
 * Exports a module's content into a package.
 *
 * @package Transtrix
 */

namespace Transtrix\Modules\Core;

use Transtrix\Contracts\Exporter;
use Transtrix\Contracts\Module;
use Transtrix\Package\Package_Writer;
use Transtrix\Plugin;
use Transtrix\Reference\Hint_Path;
use Transtrix\Reference\Reference_Hint;
use Transtrix\Result\Report;
use Transtrix\Runner\Job;
use Transtrix\Runner\Job_Cancelled;
use Transtrix\Runner\Job_Store;

defined( 'ABSPATH' ) || exit;

/**
 * A thin adapter over Package_Writer.
 *
 * The only thinking it does is pulling in the media a post references, which is
 * driven by the module's reference hints rather than by anything core-specific
 * (invariant A1) — so the same class serves any connector.
 *
 * @since 0.1.0
 */
class Core_Exporter implements Exporter {

	/**
	 * The module being exported.
	 *
	 * @var Module
	 */
	private $module;

	/**
	 * When progress was last written, microtime.
	 *
	 * @var float
	 */
	private $reported_at = 0.0;

	/**
	 * The module's hints plus other active modules' global hints.
	 *
	 * @var array<string,string>
	 */
	private $hints = array();

	/**
	 * Constructor.
	 *
	 * @since 0.1.0
	 *
	 * @param Module $module The module being exported.
	 */
	public function __construct( Module $module ) {
		$this->module = $module;
	}

	/**
	 * Write the job's objects to a package file.
	 *
	 * @since 0.1.0
	 * @since 1.0.0 Applies and carries other modules' global hints, and term images.
	 *
	 * @param Job    $job  The export job.
	 * @param string $path Destination zip path.
	 * @return Report|\WP_Error
	 */
	public function export( Job $job, string $path ) {
		$this->module->before_export( $job );

		$writer = new Package_Writer( $job, $this->module->excluded_meta_keys() );
		$global = Plugin::instance()->modules()->global_reference_hints();

		$this->hints = $this->module->reference_hints() + $global;
		$writer->set_hints( $global );

		$post_ids = array_map( 'intval', $job->object_ids() );
		$post_ids = array_merge( $post_ids, $this->dependent_ids( $post_ids ) );

		$post_ids = array_values( array_unique( $post_ids ) );
		$plan     = array();

		// One query per 500 posts and their meta, instead of one per post below.
		foreach ( array_chunk( $post_ids, 500 ) as $chunk ) {
			_prime_post_caches( array_map( 'intval', $chunk ), false, true );
		}

		foreach ( $post_ids as $post_id ) {
			$type          = (string) get_post_type( (int) $post_id );
			$plan[ $type ] = isset( $plan[ $type ] ) ? $plan[ $type ] + 1 : 1;
		}

		$progress = array_fill_keys( array_keys( $plan ), 0 );
		$media    = array();

		$this->report(
			$job,
			array(
				'phase'    => 'posts',
				'total'    => count( $post_ids ),
				'plan'     => $plan,
				'progress' => $progress,
				'media'    => 0,
			),
			true
		);

		foreach ( $post_ids as $index => $post_id ) {
			$writer->add_post( (int) $post_id );

			foreach ( $this->media_ids( (int) $post_id ) as $attachment_id ) {
				$writer->add_media( $attachment_id );
				$media[ $attachment_id ] = true;
			}

			foreach ( $this->term_ids( (int) $post_id ) as $term_id ) {
				$writer->add_term( $term_id );
			}

			++$progress[ (string) get_post_type( (int) $post_id ) ];

			$this->report(
				$job,
				array(
					'done'     => $index + 1,
					'progress' => $progress,
					'media'    => count( $media ),
				)
			);
		}

		foreach ( $writer->term_ids() as $term_id ) {
			foreach ( $this->term_media_ids( $term_id ) as $attachment_id ) {
				$writer->add_media( $attachment_id );
				$media[ $attachment_id ] = true;
			}
		}

		$this->report(
			$job,
			array(
				'phase'    => 'settings',
				'done'     => count( $post_ids ),
				'progress' => $progress,
				'media'    => count( $media ),
			),
			true
		);

		foreach ( $this->module->shared_settings() as $option => $keys ) {
			$value = get_option( (string) $option );

			if ( is_array( $value ) ) {
				$writer->add_setting( (string) $option, array_intersect_key( $value, array_flip( (array) $keys ) ) );
			}
		}

		$writer->set_payload( $this->module->export_payload( $job ) );

		$this->report( $job, array( 'phase' => 'write' ), true );

		return $writer->write( $path );
	}

	/**
	 * Record progress on the job so a client polling it can show it.
	 *
	 * Throttled: the job record is one option row, and rewriting it per post
	 * would cost more than the export itself on a large site.
	 *
	 * @since 0.1.0
	 *
	 * @param Job                 $job   The running job.
	 * @param array<string,mixed> $data  Fields to merge into the record.
	 * @param bool                $force Write even inside the throttle window.
	 * @return void
	 */
	private function report( Job $job, array $data, bool $force = false ): void {
		$now = microtime( true );

		if ( ! $force && $now - $this->reported_at < 0.4 ) {
			return;
		}

		$this->reported_at = $now;

		Job_Cancelled::check( $job->id() );

		Job_Store::update( $job->id(), $data );
	}

	/**
	 * Ids of dependent-type posts the given posts reference.
	 *
	 * Driven by the module's post hints, so the exporter never learns what a
	 * package is (invariant A1). One level deep: a dependent that references
	 * another dependent is not followed. Children are followed all the way
	 * down: an ACF repeater's sub-fields are children of the repeater field.
	 *
	 * @since 0.1.0
	 * @since 0.3.0 Reads `<id>_<number>` under a suffixed hint.
	 * @since 0.4.0 Matches `#` hint keys, and follows children of children.
	 *
	 * @param int[] $post_ids Selected post ids.
	 * @return int[]
	 */
	private function dependent_ids( array $post_ids ): array {
		$types = $this->module->followed_post_types();

		if ( array() === $types ) {
			return array();
		}

		$ids = array();

		foreach ( $this->hints as $hint_key => $notation ) {
			$hint = Reference_Hint::from( (string) $notation );

			if ( ! $hint instanceof Reference_Hint || Reference_Hint::TYPE_POST !== $hint->type() ) {
				continue;
			}

			$parsed = Hint_Path::split( (string) $hint_key );

			foreach ( $post_ids as $post_id ) {
				foreach ( $this->meta_values( (int) $post_id, $parsed['key'] ) as $value ) {
					$ids = array_merge( $ids, Hint_Path::collect_at( $value, $parsed['segments'], $hint->is_suffixed() ) );
				}
			}
		}

		for ( $parents = $post_ids; array() !== $parents; ) {
			$parents = array_values( array_diff( $this->child_ids( $parents ), $ids, $post_ids ) );
			$ids     = array_merge( $ids, $parents );
		}

		return array_values(
			array_filter(
				array_unique( array_map( 'intval', $ids ) ),
				static function ( $id ) use ( $types ) {
					return $id > 0 && in_array( get_post_type( $id ), $types, true );
				}
			)
		);
	}

	/**
	 * Ids of dependent-type posts whose parent is one of the given posts.
	 *
	 * A WooCommerce variation names its product only through post_parent — no
	 * meta on the product lists it — so a hint can never find it. Read straight
	 * from the posts table for the same reason Object_Query does: a
	 * pre_get_posts filter must not decide what leaves the site.
	 *
	 * @since 0.1.0
	 *
	 * @param int[] $post_ids Selected post ids.
	 * @return int[]
	 */
	private function child_ids( array $post_ids ): array {
		global $wpdb;

		$types    = $this->module->dependent_post_types();
		$post_ids = array_values( array_filter( array_map( 'intval', $post_ids ) ) );

		if ( array() === $types || array() === $post_ids ) {
			return array();
		}

		$ids_in   = implode( ',', array_fill( 0, count( $post_ids ), '%d' ) );
		$types_in = implode( ',', array_fill( 0, count( $types ), '%s' ) );

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, WordPress.DB.PreparedSQLPlaceholders.UnfinishedPrepare -- placeholders built above; export enumeration must bypass query filters.
		$children = $wpdb->get_col( $wpdb->prepare( "SELECT ID FROM {$wpdb->posts} WHERE post_parent IN ($ids_in) AND post_type IN ($types_in) AND post_status <> 'auto-draft'", array_merge( $post_ids, array_map( 'strval', $types ) ) ) );

		return array_map( 'intval', (array) $children );
	}

		/**
		 * Term ids a post names by id inside a meta value.
		 *
		 * These are not the post's assigned terms — those travel on the record.
		 * A pricing category is attached to nothing and referenced only by id, so
		 * without this it never leaves the site and the id means nothing on arrival.
		 *
		 * @since 0.1.0
		 * @since 0.4.0 Matches `#` hint keys.
		 *
		 * @param int $post_id Post id.
		 * @return int[]
		 */
	private function term_ids( int $post_id ): array {
		$ids = array();

		foreach ( $this->hints as $hint_key => $notation ) {
			$hint = Reference_Hint::from( (string) $notation );

			if ( ! $hint instanceof Reference_Hint || Reference_Hint::TYPE_TERM !== $hint->type() ) {
				continue;
			}

			$parsed   = Hint_Path::split( (string) $hint_key );
			$taxonomy = $hint->taxonomy();

			foreach ( $this->meta_values( $post_id, $parsed['key'] ) as $value ) {
				foreach ( Hint_Path::collect_at( $value, $parsed['segments'] ) as $id ) {
					$term = $id > 0 ? get_term( (int) $id ) : null;

					// An id that is not a term of the named taxonomy is not a
					// reference at all. WP Travel Engine's pricing categories
					// are mostly plain local keys that happen to collide with
					// unrelated term ids, and exporting those terms would
					// invite the importer to rewrite a price into a trip tag.
					if ( ! $term instanceof \WP_Term ) {
						continue;
					}

					if ( '' !== $taxonomy && $term->taxonomy !== $taxonomy ) {
						continue;
					}

					$ids[] = (int) $term->term_id;
				}
			}
		}

		return array_values( array_unique( $ids ) );
	}

	/**
	 * Every value of the post's, or term's, meta keys a hint's key names.
	 *
	 * @since 0.4.0
	 *
	 * @param int    $post_id  Post id.
	 * @param string $hint_key Meta key part of a hint; `#` matches a row number.
	 * @param string $type     `post` or `term`: whose id it is.
	 * @return array<int,mixed>
	 */
	private function meta_values( int $post_id, string $hint_key, string $type = 'post' ): array {
		if ( false === strpos( $hint_key, Hint_Path::INDEXED ) ) {
			return (array) get_metadata( $type, $post_id, $hint_key, false );
		}

		$values = array();

		// Bulk mode returns raw strings; unserialize each, as a single key would be.
		foreach ( (array) get_metadata( $type, $post_id ) as $key => $raw ) {
			if ( Hint_Path::matches( $hint_key, (string) $key ) ) {
				$values = array_merge( $values, array_map( 'maybe_unserialize', (array) $raw ) );
			}
		}

		return $values;
	}

	/**
	 * Attachment ids behind the URLs at a path.
	 *
	 * @since 0.3.0
	 *
	 * @param mixed    $value    The whole meta value.
	 * @param string[] $segments Path to the URLs.
	 * @return int[]
	 */
	private function url_ids( $value, array $segments ): array {
		$ids = array();

		Hint_Path::rewrite_at(
			maybe_unserialize( $value ),
			$segments,
			static function ( $url ) use ( &$ids ) {
				if ( is_string( $url ) && '' !== $url ) {
					$ids[] = attachment_url_to_postid( $url );
				}

				return $url;
			}
		);

		return $ids;
	}

	/**
	 * Attachment ids a post references, through hints and through its content.
	 *
	 * @since 0.1.0
	 * @since 0.3.0 Follows attachment URL hints too.
	 * @since 0.4.0 Matches `#` hint keys.
	 *
	 * @param int $post_id Post id.
	 * @return int[]
	 */
	private function media_ids( int $post_id ): array {
		$ids = array();

		foreach ( $this->hints as $hint_key => $notation ) {
			$hint = Reference_Hint::from( (string) $notation );

			if ( ! $hint instanceof Reference_Hint || ! in_array( $hint->type(), array( Reference_Hint::TYPE_ATTACHMENT, Reference_Hint::TYPE_ATTACHMENT_URL ), true ) ) {
				continue;
			}

			// A hint may address a path inside the value, so only the ids at
			// that path are collected — not every number in the array.
			$parsed = Hint_Path::split( (string) $hint_key );

			foreach ( $this->meta_values( $post_id, $parsed['key'] ) as $value ) {
				$ids = array_merge( $ids, Reference_Hint::TYPE_ATTACHMENT_URL === $hint->type() ? $this->url_ids( $value, $parsed['segments'] ) : Hint_Path::collect_at( $value, $parsed['segments'] ) );
			}
		}

		$content = (string) get_post_field( 'post_content', $post_id );

		if ( 1 === preg_match_all( '#wp-image-(\d+)#', $content, $matches ) || ! empty( $matches[1] ) ) {
			$ids = array_merge( $ids, array_map( 'intval', $matches[1] ) );
		}

		return array_values(
			array_filter(
				array_unique( $ids ),
				static function ( $id ) {
					return $id > 0 && 'attachment' === get_post_type( $id );
				}
			)
		);
	}

	/**
	 * Attachment ids a term's meta references, through the module's term hints and other modules' global ones.
	 *
	 * @since 1.0.0
	 *
	 * @param int $term_id Source term id.
	 * @return int[]
	 */
	private function term_media_ids( int $term_id ): array {
		$ids = array();

		foreach ( $this->module->term_reference_hints() + Plugin::instance()->modules()->global_reference_hints() as $hint_key => $notation ) {
			$hint = Reference_Hint::from( (string) $notation );

			if ( ! $hint instanceof Reference_Hint || ! in_array( $hint->type(), array( Reference_Hint::TYPE_ATTACHMENT, Reference_Hint::TYPE_ATTACHMENT_URL ), true ) ) {
				continue;
			}

			$parsed = Hint_Path::split( (string) $hint_key );

			foreach ( $this->meta_values( $term_id, $parsed['key'], 'term' ) as $value ) {
				$ids = array_merge( $ids, Reference_Hint::TYPE_ATTACHMENT_URL === $hint->type() ? $this->url_ids( $value, $parsed['segments'] ) : Hint_Path::collect_at( $value, $parsed['segments'] ) );
			}
		}

		return array_values(
			array_filter(
				array_unique( $ids ),
				static function ( $id ) {
					return $id > 0 && 'attachment' === get_post_type( $id );
				}
			)
		);
	}
}
