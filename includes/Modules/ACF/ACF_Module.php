<?php
/**
 * The Advanced Custom Fields connector.
 *
 * @package Transtrix
 */

namespace Transtrix\Modules\ACF;

use Transtrix\Contracts\Module;
use Transtrix\Result\Report;
use Transtrix\Runner\Job;
use Transtrix\Runner\Object_Query;

defined( 'ABSPATH' ) || exit;

/**
 * Field groups, and the post types, taxonomies and options pages built in ACF.
 *
 * Field values are not this module's content: they are meta on posts other
 * modules export. Its hints reach them through global_reference_hints().
 *
 * @since 0.4.0
 */
class ACF_Module extends Module {

	/**
	 * ACF definitions that exist only on newer versions, added when registered.
	 */
	const OPTIONAL_TYPES = array( 'acf-post-type', 'acf-taxonomy', 'acf-ui-options-page' );

	/**
	 * Hints built from this site's fields, once per request.
	 *
	 * @var array<string,string>|null
	 */
	private $hints = null;

	/**
	 * Module id.
	 *
	 * @return string
	 */
	public function id(): string {
		return 'acf';
	}

	/**
	 * Human label.
	 *
	 * @return string
	 */
	public function label(): string {
		return __( 'Advanced Custom Fields', 'transtrix' );
	}

	/**
	 * Whether ACF or ACF PRO is active.
	 *
	 * @return bool
	 */
	public function is_available(): bool {
		return class_exists( 'ACF' );
	}

	/**
	 * Card subtitle, with the installed version.
	 *
	 * @return string
	 */
	public function source(): string {
		if ( ! defined( 'ACF_VERSION' ) ) {
			return __( 'Advanced Custom Fields', 'transtrix' );
		}

		return defined( 'ACF_PRO' ) && ACF_PRO
			/* translators: %s: ACF PRO version. */
			? sprintf( __( 'ACF PRO v%s', 'transtrix' ), ACF_VERSION )
			/* translators: %s: ACF version. */
			: sprintf( __( 'ACF v%s', 'transtrix' ), ACF_VERSION );
	}

	/**
	 * Card description.
	 *
	 * @return string
	 */
	public function description(): string {
		return __( 'Field groups and their fields, with the post types, taxonomies and options pages created in ACF, and the entries of those post types. Field values travel with the content they are saved on.', 'transtrix' );
	}

	/**
	 * Content post types.
	 *
	 * @return string[]
	 */
	public function post_types(): array {
		$types = array( 'acf-field-group', 'acf-field' );

		foreach ( self::OPTIONAL_TYPES as $type ) {
			if ( post_type_exists( $type ) ) {
				$types[] = $type;
			}
		}

		return array_values( array_unique( array_merge( $types, $this->registered( 'acf_get_acf_post_types', 'post_type' ) ) ) );
	}

	/**
	 * Keys of the post types or taxonomies this site defines in ACF.
	 *
	 * Their entries have no other module, so they travel here. Only active
	 * definitions: an inactive one registers nothing to hold entries.
	 *
	 * @param string $getter  acf_get_acf_post_types or acf_get_acf_taxonomies.
	 * @param string $setting The definition's key setting: post_type or taxonomy.
	 * @return string[]
	 */
	private function registered( string $getter, string $setting ): array {
		if ( ! function_exists( $getter ) ) {
			return array();
		}

		$keys = array();

		foreach ( (array) $getter( array( 'active' => true ) ) as $definition ) {
			if ( ! empty( $definition[ $setting ] ) ) {
				$keys[] = (string) $definition[ $setting ];
			}
		}

		return $keys;
	}

	/**
	 * Fields belong to a group: picking the group brings them, sub-fields too.
	 *
	 * @return string[]
	 */
	public function dependent_post_types(): array {
		return array( 'acf-field' );
	}

	/**
	 * Taxonomies created in ACF.
	 *
	 * @return string[]
	 */
	public function taxonomies(): array {
		return $this->registered( 'acf_get_acf_taxonomies', 'taxonomy' );
	}

	/**
	 * The featured image of entries in ACF-made post types.
	 *
	 * Field definitions hold no ids worth remapping; a location rule naming a
	 * post id is left as written.
	 *
	 * @return array<string,string>
	 */
	public function reference_hints(): array {
		return array( '_thumbnail_id' => 'attachment' );
	}

	/**
	 * Hints for every field value this site's field groups can store.
	 *
	 * @return array<string,string>
	 */
	public function global_reference_hints(): array {
		if ( null === $this->hints ) {
			$this->hints = array();

			if ( function_exists( 'acf_get_field_groups' ) && function_exists( 'acf_get_fields' ) ) {
				foreach ( acf_get_field_groups() as $group ) {
					$this->hints += ACF_Hints::from_fields( (array) acf_get_fields( $group ) );
				}
			}
		}

		return $this->hints;
	}

	/**
	 * Readable names for types this module owns, for when its plugin is inactive.
	 *
	 * @since 1.0.0
	 *
	 * @return array<string,string>
	 */
	public function type_names(): array {
		return array(
			'acf-field-group' => __( 'Field groups', 'transtrix' ),
			'acf-field'       => __( 'Fields', 'transtrix' ),
		);
	}

	/**
	 * Counts for the module card.
	 *
	 * @return array<string,int>
	 */
	public function counts(): array {
		$counts = array();

		foreach ( $this->post_types() as $post_type ) {
			$counts[ $post_type ] = Object_Query::count( $post_type );
		}

		foreach ( $this->taxonomies() as $taxonomy ) {
			$total = taxonomy_exists( $taxonomy ) ? wp_count_terms(
				array(
					'taxonomy'   => $taxonomy,
					'hide_empty' => false,
				)
			) : 0;

			$counts[ $taxonomy ] = is_wp_error( $total ) ? 0 : (int) $total;
		}

		return $counts;
	}

	/**
	 * Make imported definitions take effect on the next request.
	 *
	 * Rows written outside ACF's API skip the cache clearing it would do, and a
	 * new post type or taxonomy has no rewrite rules until they are rebuilt.
	 *
	 * @param Job    $job    The import job.
	 * @param Report $report Unused.
	 * @return void
	 */
	public function after_import( Job $job, Report $report ): void {
		unset( $report );

		if ( function_exists( 'wp_cache_supports' ) && wp_cache_supports( 'flush_group' ) ) {
			wp_cache_flush_group( 'acf' );
		}

		foreach ( (array) $job->get_state( 'imported_ids', array() ) as $post_id ) {
			if ( in_array( get_post_type( (int) $post_id ), array( 'acf-post-type', 'acf-taxonomy' ), true ) ) {
				// Rebuilt lazily by WordPress on the next request.
				delete_option( 'rewrite_rules' );
				return;
			}
		}
	}
}
