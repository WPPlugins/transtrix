<?php
/**
 * Builds a package zip.
 *
 * @package Transtrix
 */

namespace Transtrix\Package;

use Transtrix\Media\Media_Collector;
use Transtrix\Result\Report;
use Transtrix\Runner\Job;
use WP_Error;
use ZipArchive;

defined( 'ABSPATH' ) || exit;

/**
 * Writes manifest.json plus content/posts.json and content/terms.json into a zip.
 *
 * Content is read through the WordPress API (invariant A4), never raw SQL.
 * Attachments travel through Media_Collector rather than as post records, so
 * the importer has one place that knows how to put a file back.
 *
 * @since 0.1.0
 */
class Package_Writer {

	/**
	 * The job this package is being built for.
	 *
	 * @var Job
	 */
	private $job;

	/**
	 * Collected post records.
	 *
	 * @var array<int,array<string,mixed>>
	 */
	private $posts = array();

	/**
	 * Outcome of the collection pass.
	 *
	 * @var Report
	 */
	private $report;

	/**
	 * Media collected alongside the posts.
	 *
	 * @var Media_Collector
	 */
	private $media;

	/**
	 * Every collected term, keyed by source term id, parents first.
	 *
	 * Holds the terms assigned to exported posts, their ancestors, and terms
	 * named only by id inside a meta array (a pricing category is attached to
	 * nothing, so wp_get_object_terms() never sees it, yet the id in that meta
	 * is meaningless on the target unless the term travels with it).
	 *
	 * @var array<int,array<string,mixed>>
	 */
	private $terms = array();

	/**
	 * Slices of global options the module's posts depend on.
	 *
	 * @var array<string,array<string,mixed>>
	 */
	private $settings = array();

	/**
	 * The module's own payload (Module::export_payload()).
	 *
	 * @var array<string,mixed>
	 */
	private $payload = array();

	/**
	 * Reference hints from other modules that applied to this export.
	 *
	 * @var array<string,string>
	 */
	private $hints = array();

	/**
	 * Meta keys that must not be written, as a lookup.
	 *
	 * @var array<string,int>
	 */
	private $excluded_meta_keys = array();

	/**
	 * Meta key prefixes that must not be written: entries given as 'prefix*'.
	 *
	 * @var string[]
	 */
	private $excluded_meta_prefixes = array();

	/**
	 * Constructor.
	 *
	 * @since 0.1.0
	 * @since 0.3.0 A trailing `*` on an excluded key excludes every key with that prefix.
	 *
	 * @param Job      $job                 The export job.
	 * @param string[] $excluded_meta_keys  Meta keys the module forbids exporting.
	 */
	public function __construct( Job $job, array $excluded_meta_keys = array() ) {
		$this->job    = $job;
		$this->report = new Report();
		$this->media  = new Media_Collector();

		foreach ( array_map( 'strval', $excluded_meta_keys ) as $key ) {
			if ( '*' === substr( $key, -1 ) ) {
				$this->excluded_meta_prefixes[] = substr( $key, 0, -1 );
			} else {
				$this->excluded_meta_keys[ $key ] = 1;
			}
		}
	}

	/**
	 * Carry part of an option with the package.
	 *
	 * @since 0.1.0
	 *
	 * @param string              $option Option name.
	 * @param array<string,mixed> $value  The keys of that option to carry.
	 * @return void
	 */
	public function add_setting( string $option, array $value ): void {
		$this->settings[ $option ] = $value;
	}

	/**
	 * Carry the module's own payload with the package.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $payload Module::export_payload() output.
	 * @return void
	 */
	public function set_payload( array $payload ): void {
		$this->payload = $payload;
	}

	/**
	 * Carry the hints of plugins whose meta rides on these posts.
	 *
	 * The importing site needs them to remap that meta whether or not it has
	 * the plugin's field definitions yet.
	 *
	 * @since 0.4.0
	 *
	 * @param array<string,string> $hints Hint key => notation.
	 * @return void
	 */
	public function set_hints( array $hints ): void {
		$this->hints = $hints;
	}

	/**
	 * Collect an attachment, file and all.
	 *
	 * @since 0.1.0
	 *
	 * @param int $attachment_id Attachment id.
	 * @return bool True when the attachment was added.
	 */
	public function add_media( int $attachment_id ): bool {
		if ( $this->media->has( $attachment_id ) ) {
			return true;
		}

		$added = $this->media->add( $attachment_id );

		if ( true !== $added ) {
			$this->report->add_failure( (string) $attachment_id, (string) $added );
			return false;
		}

		$this->report->add_created();

		return true;
	}

	/**
	 * Collect one post, its meta and its terms.
	 *
	 * @since 0.1.0
	 * @since 1.0.0 Also collects each assigned term with its meta and ancestors, the post's password and its path.
	 *
	 * @param int $post_id Post id.
	 * @return bool True when the post was added.
	 */
	public function add_post( int $post_id ): bool {
		$post = get_post( $post_id );

		if ( ! $post instanceof \WP_Post ) {
			$this->report->add_failure( (string) $post_id, __( 'This item no longer exists on this site.', 'transtrix' ) );
			return false;
		}

		if ( 'attachment' === $post->post_type ) {
			return $this->add_media( $post_id );
		}

		$meta = array();

		foreach ( get_post_meta( $post_id ) as $key => $values ) {
			// A6: a denied key never reaches the package, so it cannot leak by
			// being written, inspected in the zip, or shipped to a third party.
			if ( $this->is_excluded( (string) $key ) ) {
				continue;
			}

			// get_post_meta() in bulk mode returns raw strings; unserialize each.
			$meta[ $key ] = array_map( 'maybe_unserialize', (array) $values );
		}

		$terms = array();

		foreach ( get_object_taxonomies( $post->post_type ) as $taxonomy ) {
			$assigned = wp_get_object_terms( $post_id, $taxonomy );

			if ( is_wp_error( $assigned ) ) {
				continue;
			}

			foreach ( $assigned as $term ) {
				$this->add_term( (int) $term->term_id );

				$terms[ $taxonomy ][] = array(
					// The source id travels beside the slug. Terms are matched by
					// slug, but meta can reference a term by id, and without the
					// source id there is nothing to map that reference from.
					'id'          => (int) $term->term_id,
					'slug'        => $term->slug,
					'name'        => $term->name,
					'description' => $term->description,
					'parent_slug' => $this->parent_slug( $term->parent, $taxonomy ),
				);
			}
		}

		$this->posts[] = array(
			'id'            => $post->ID,
			'post_type'     => $post->post_type,
			'post_title'    => $post->post_title,
			'post_name'     => $post->post_name,
			'post_status'   => $post->post_status,
			'post_content'  => $post->post_content,
			'post_excerpt'  => $post->post_excerpt,
			'post_password' => $post->post_password,
			'post_date_gmt' => $post->post_date_gmt,
			'menu_order'    => (int) $post->menu_order,
			'post_parent'   => (int) $post->post_parent,
			// What tells two pages with one slug apart (Conflict_Resolver::is_pathed()).
			'post_path'     => is_post_type_hierarchical( $post->post_type ) ? (string) get_page_uri( $post ) : '',
			'meta'          => $meta,
			'terms'         => $terms,
		);

		$this->report->add_created();

		return true;
	}

	/**
	 * Collect a term, with its meta and every ancestor, parents first.
	 *
	 * @since 0.1.0
	 * @since 1.0.0 Carries the term's meta and every ancestor.
	 *
	 * @param int $term_id Source term id.
	 * @return bool True when the term was added or is already collected.
	 */
	public function add_term( int $term_id ): bool {
		if ( isset( $this->terms[ $term_id ] ) ) {
			return true;
		}

		$term = get_term( $term_id );

		if ( ! $term instanceof \WP_Term ) {
			return false;
		}

		$ancestors = get_ancestors( $term_id, $term->taxonomy, 'taxonomy' );

		foreach ( array_reverse( $ancestors ) as $ancestor_id ) {
			$this->add_term( (int) $ancestor_id );
		}

		$this->terms[ $term_id ] = array(
			'id'          => (int) $term->term_id,
			'taxonomy'    => $term->taxonomy,
			'slug'        => $term->slug,
			'name'        => $term->name,
			'description' => $term->description,
			'parent_slug' => $this->parent_slug( $term->parent, $term->taxonomy ),
			'meta'        => $this->term_meta( $term_id ),
		);

		return true;
	}

	/**
	 * Source ids of every collected term.
	 *
	 * @since 1.0.0
	 *
	 * @return int[]
	 */
	public function term_ids(): array {
		return array_keys( $this->terms );
	}

	/**
	 * A term's meta, minus keys the package never carries.
	 *
	 * @since 1.0.0
	 *
	 * @param int $term_id Source term id.
	 * @return array<string,array<int,mixed>>
	 */
	private function term_meta( int $term_id ): array {
		$meta = array();

		foreach ( get_term_meta( $term_id ) as $key => $values ) {
			if ( $this->is_excluded( (string) $key ) ) {
				continue;
			}

			$meta[ $key ] = array_map( 'maybe_unserialize', (array) $values );
		}

		return $meta;
	}

	/**
	 * Write the zip to disk.
	 *
	 * @since 0.1.0
	 * @since 0.4.0 Records the carried hints in the manifest.
	 *
	 * @param string $path Destination file path.
	 * @return Report|WP_Error The collection report, or an error when the zip could not be written.
	 */
	public function write( string $path ) {
		$posts_json    = wp_json_encode( $this->posts );
		$terms_json    = wp_json_encode( array_values( $this->terms ) );
		$settings_json = wp_json_encode( (object) $this->settings );
		$payload_json  = wp_json_encode( (object) $this->payload );

		if ( ! is_string( $terms_json ) || ! is_string( $settings_json ) || ! is_string( $payload_json ) ) {
			return new WP_Error( 'transtrix_encode_failed', __( 'The package could not be written. Check that the uploads folder has free space.', 'transtrix' ) );
		}

		if ( ! is_string( $posts_json ) ) {
			return new WP_Error( 'transtrix_encode_failed', __( 'The package could not be written. Check that the uploads folder has free space.', 'transtrix' ) );
		}

		$media_records = $this->media->records();
		$media_json    = wp_json_encode( $media_records );

		if ( ! is_string( $media_json ) ) {
			return new WP_Error( 'transtrix_encode_failed', __( 'The package could not be written. Check that the uploads folder has free space.', 'transtrix' ) );
		}

		$manifest = new Manifest(
			array(
				'module_id' => $this->job->module_id(),
				'counts'    => array(
					'posts' => count( $this->posts ),
					'media' => count( $media_records ),
				),
				'hints'     => (object) $this->hints,
			)
		);
		$manifest->add_checksum( 'content/posts.json', $posts_json );
		$manifest->add_checksum( 'content/terms.json', $terms_json );
		$manifest->add_checksum( 'content/media.json', $media_json );
		$manifest->add_checksum( 'content/settings.json', $settings_json );
		$manifest->add_checksum( 'content/payload.json', $payload_json );

		foreach ( $this->media->files() as $relative_path => $file ) {
			$manifest->add_hash( $relative_path, $file['sha256'] );
		}

		$manifest_json = wp_json_encode( $manifest->to_array() );

		if ( ! is_string( $manifest_json ) ) {
			return new WP_Error( 'transtrix_encode_failed', __( 'The package could not be written. Check that the uploads folder has free space.', 'transtrix' ) );
		}

		$zip    = new ZipArchive();
		$opened = $zip->open( $path, ZipArchive::CREATE | ZipArchive::OVERWRITE );

		if ( true !== $opened ) {
			return new WP_Error( 'transtrix_zip_open_failed', __( 'The package could not be created. Check that the uploads folder is writable.', 'transtrix' ) );
		}

		$zip->addFromString( 'manifest.json', $manifest_json );
		$zip->addFromString( 'content/posts.json', $posts_json );
		$zip->addFromString( 'content/terms.json', $terms_json );
		$zip->addFromString( 'content/media.json', $media_json );
		$zip->addFromString( 'content/settings.json', $settings_json );
		$zip->addFromString( 'content/payload.json', $payload_json );

		foreach ( $this->media->files() as $relative_path => $file ) {
			$zip->addFile( $file['path'], $relative_path );
		}

		// close() is where the zip is actually written; a full disk fails here.
		if ( ! $zip->close() ) {
			wp_delete_file( $path );

			return new WP_Error( 'transtrix_zip_write_failed', __( 'The package could not be written. Check that the uploads folder has free space.', 'transtrix' ) );
		}

		return $this->report;
	}

	/**
	 * Slug of a term's parent, so hierarchy survives without carrying ids.
	 *
	 * @since 0.1.0
	 *
	 * @param int    $parent_id Parent term id.
	 * @param string $taxonomy  Taxonomy name.
	 * @return string Empty string when there is no parent.
	 */
	private function parent_slug( int $parent_id, string $taxonomy ): string {
		if ( $parent_id <= 0 ) {
			return '';
		}

		$parent = get_term( $parent_id, $taxonomy );

		return ( $parent instanceof \WP_Term ) ? $parent->slug : '';
	}

	/**
	 * Whether the module forbids a meta key, by name or by prefix.
	 *
	 * @since 0.3.0
	 *
	 * @param string $key Meta key.
	 * @return bool
	 */
	private function is_excluded( string $key ): bool {
		if ( isset( $this->excluded_meta_keys[ $key ] ) ) {
			return true;
		}

		foreach ( $this->excluded_meta_prefixes as $prefix ) {
			if ( 0 === strpos( $key, $prefix ) ) {
				return true;
			}
		}

		return false;
	}
}
