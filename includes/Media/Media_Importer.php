<?php
/**
 * Imports attachments, matching by checksum before writing anything.
 *
 * @package Transtrix
 */

namespace Transtrix\Media;

use Transtrix\Import\Restore_Point;
use Transtrix\Reference\Id_Map;
use Transtrix\Reference\Reference_Hint;
use Transtrix\Result\Report;

defined( 'ABSPATH' ) || exit;

/**
 * Checksum first, sideload second (invariant A5).
 *
 * The checksum of every imported file is stored on the attachment, so the
 * second import of the same package finds the file instead of duplicating it.
 *
 * @since 0.1.0
 */
class Media_Importer {

	/**
	 * Meta key holding the sha256 of an imported file.
	 */
	const CHECKSUM_META = '_transtrix_checksum';

	/**
	 * Directory the package was extracted into.
	 *
	 * @var string
	 */
	private $work_dir;

	/**
	 * Top-level upload directories whose files keep their place.
	 *
	 * @var string[]
	 */
	private $protected_dirs;

	/**
	 * Constructor.
	 *
	 * @since 0.1.0
	 * @since 0.3.0 Takes $protected_dirs.
	 *
	 * @param string   $work_dir       Trailing-slashed extraction directory.
	 * @param string[] $protected_dirs Top-level upload directories whose files keep their place.
	 */
	public function __construct( string $work_dir, array $protected_dirs = array() ) {
		$this->work_dir       = trailingslashit( $work_dir );
		$this->protected_dirs = $protected_dirs;
	}

	/**
	 * Import every media record, filling the id map.
	 *
	 * @since 0.1.0
	 * @since 0.3.0 A protected file matches only a copy in its protected directory.
	 *
	 * @param array<int,array<string,mixed>> $records Media records from the package.
	 * @param Id_Map                         $map     The id map to fill.
	 * @param Report                         $report  Outcome report.
	 * @param Restore_Point                  $restore Restore point recording what gets created.
	 * @return void
	 */
	public function import( array $records, Id_Map $map, Report $report, Restore_Point $restore ): void {
		foreach ( $records as $record ) {
			$old_id = isset( $record['id'] ) ? (int) $record['id'] : 0;

			if ( $old_id <= 0 ) {
				$report->add_failure( __( '(unnamed media)', 'transtrix' ), __( 'This media item has no ID in the package.', 'transtrix' ) );
				continue;
			}

			$existing = $this->find_by_checksum( (string) ( $record['sha256'] ?? '' ), $this->protected_subdir( $record ) );

			if ( $existing > 0 ) {
				$map->add( Reference_Hint::TYPE_POST, $old_id, $existing );
				$report->add_skipped();
				continue;
			}

			$new_id = $this->sideload( $record );

			if ( is_wp_error( $new_id ) ) {
				$report->add_failure( (string) ( $record['filename'] ?? $old_id ), $new_id->get_error_message() );
				continue;
			}

			$map->add( Reference_Hint::TYPE_POST, $old_id, $new_id );
			$restore->record_created_post( $new_id );
			$report->add_created();
		}
	}

	/**
	 * Find an attachment already carrying this checksum.
	 *
	 * @since 0.1.0
	 * @since 0.3.0 A protected file only matches a copy inside the same protected directory.
	 *
	 * @param string $checksum sha256 of the file.
	 * @param string $subdir   Protected sub-directory the file belongs in, or ''.
	 * @return int Attachment id, or 0.
	 */
	private function find_by_checksum( string $checksum, string $subdir = '' ): int {
		if ( '' === $checksum ) {
			return 0;
		}

		$found = get_posts(
			array(
				'post_type'              => 'attachment',
				'post_status'            => 'any',
				'posts_per_page'         => '' === $subdir ? 1 : 20,
				'fields'                 => 'ids',
				'no_found_rows'          => true,
				'update_post_term_cache' => false,
				'meta_key'               => self::CHECKSUM_META, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- one indexed marker lookup, limit 1.
				'meta_value'             => $checksum, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value -- one indexed marker lookup, limit 1.
			)
		);

		if ( '' === $subdir ) {
			return empty( $found ) ? 0 : (int) $found[0];
		}

		// A public copy of a paid file is not a match: linking to it would
		// hand out the file the protected directory exists to hold back.
		$top = strtok( $subdir, '/' ) . '/';

		foreach ( $found as $id ) {
			if ( 0 === strpos( (string) get_post_meta( (int) $id, '_wp_attached_file', true ), $top ) ) {
				return (int) $id;
			}
		}

		return 0;
	}

	/**
	 * The upload sub-directory a protected file must keep, or '' for any other file.
	 *
	 * The path comes from the package, so only plain directory names pass; a
	 * protected file with any other path still lands in its protected root.
	 *
	 * @since 0.3.0
	 *
	 * @param array<string,mixed> $record One media record.
	 * @return string
	 */
	private function protected_subdir( array $record ): string {
		$subdir = (string) ( $record['subdir'] ?? '' );
		$top    = explode( '/', $subdir )[0];

		if ( '' === $top || ! in_array( $top, $this->protected_dirs, true ) ) {
			return '';
		}

		return 1 === preg_match( '#^[A-Za-z0-9_-]+(/[A-Za-z0-9_-]+)*$#', $subdir ) ? $subdir : $top;
	}

	/**
	 * Write the file into the uploads directory and register it.
	 *
	 * @since 0.1.0
	 * @since 0.2.0 Copies the packaged sizes instead of rebuilding them.
	 * @since 0.3.0 Keeps a protected file in its protected directory.
	 * @since 1.0.0 Names a file type this site does not allow, instead of reporting it missing.
	 *
	 * @param array<string,mixed> $record One media record.
	 * @return int|\WP_Error New attachment id.
	 */
	private function sideload( array $record ) {
		$file     = (string) ( $record['file'] ?? '' );
		$filename = sanitize_file_name( (string) ( $record['filename'] ?? basename( $file ) ) );

		// Said first: the reader never extracts a type this site refuses, so
		// "missing" would blame the package for a rule of this site.
		if ( ! wp_check_filetype( $filename )['ext'] ) {
			return new \WP_Error(
				'transtrix_media_type_not_allowed',
				sprintf(
					/* translators: %s: file extension in capitals, for example SVG. */
					__( 'This site does not allow %s uploads.', 'transtrix' ),
					strtoupper( pathinfo( $filename, PATHINFO_EXTENSION ) )
				)
			);
		}

		$real = $this->package_file( $file );

		if ( '' === $real ) {
			return new \WP_Error( 'transtrix_media_missing', __( 'The package does not contain this media file.', 'transtrix' ) );
		}

		$type = wp_check_filetype_and_ext( $real, $filename );

		if ( empty( $type['ext'] ) || empty( $type['type'] ) ) {
			return new \WP_Error( 'transtrix_media_wrong_type', __( 'This media file is not a type this site accepts.', 'transtrix' ) );
		}

		if ( ! empty( $type['proper_filename'] ) ) {
			$filename = (string) $type['proper_filename'];
		}

		require_once ABSPATH . 'wp-admin/includes/file.php';

		// WordPress's own sideload: the same type checks and upload filters a
		// file added in the media library gets, and the file is moved out of the
		// extracted package rather than read into memory.
		$sideload = array(
			'name'     => $filename,
			'tmp_name' => $real,
			'size'     => (int) filesize( $real ),
			'error'    => 0,
		);

		$subdir   = $this->protected_subdir( $record );
		$keep_dir = static function ( array $dirs ) use ( $subdir ): array {
			$dirs['subdir'] = '/' . $subdir;
			$dirs['path']   = $dirs['basedir'] . $dirs['subdir'];
			$dirs['url']    = $dirs['baseurl'] . $dirs['subdir'];

			return $dirs;
		};

		if ( '' !== $subdir ) {
			add_filter( 'upload_dir', $keep_dir, PHP_INT_MAX );
		}

		try {
			$upload = wp_handle_sideload( $sideload, array( 'test_form' => false ) );
		} finally {
			remove_filter( 'upload_dir', $keep_dir, PHP_INT_MAX );
		}

		if ( ! empty( $upload['error'] ) || empty( $upload['file'] ) ) {
			return new \WP_Error( 'transtrix_media_upload_failed', (string) ( $upload['error'] ?? __( 'The media file could not be saved.', 'transtrix' ) ) );
		}

		$attachment_id = wp_insert_attachment(
			wp_slash(
				array(
					'post_mime_type' => (string) $type['type'],
					'post_title'     => (string) ( $record['title'] ?? $record['filename'] ?? '' ),
					'post_excerpt'   => (string) ( $record['caption'] ?? '' ),
					'post_content'   => (string) ( $record['description'] ?? '' ),
					'post_status'    => 'inherit',
				)
			),
			$upload['file'],
			0,
			true
		);

		if ( is_wp_error( $attachment_id ) ) {
			return $attachment_id;
		}

		require_once ABSPATH . 'wp-admin/includes/image.php';

		$metadata = $this->copy_sizes( $record, $file, (string) $upload['file'] );

		if ( null === $metadata ) {
			wp_update_attachment_metadata( $attachment_id, wp_generate_attachment_metadata( $attachment_id, $upload['file'] ) );
		} else {
			wp_update_attachment_metadata( $attachment_id, $metadata );
			// Only sizes this site registers and the package lacks; none when both sites match.
			wp_update_image_subsizes( $attachment_id );
		}
		// The file's own hash, never the package's claim: a claimed checksum
		// stored on a different file would capture every later honest match.
		update_post_meta( $attachment_id, self::CHECKSUM_META, (string) hash_file( 'sha256', $upload['file'] ) );

		if ( ! empty( $record['alt'] ) ) {
			update_post_meta( $attachment_id, '_wp_attachment_image_alt', wp_slash( (string) $record['alt'] ) );
		}

		return (int) $attachment_id;
	}

	/**
	 * Copy the packaged sizes beside the sideloaded original.
	 *
	 * Each file takes a free name in the upload directory, so nothing already
	 * there is overwritten; the metadata names what each file actually got.
	 *
	 * @since 0.2.0
	 *
	 * @param array<string,mixed> $record Media record.
	 * @param string              $file   Package-relative path of the original.
	 * @param string              $target Absolute path the original was saved to.
	 * @return array<string,mixed>|null Attachment metadata, or null to generate it.
	 */
	private function copy_sizes( array $record, string $file, string $target ): ?array {
		$meta = isset( $record['metadata'] ) && is_array( $record['metadata'] ) ? $record['metadata'] : array();

		if ( empty( $meta['sizes'] ) || ! is_array( $meta['sizes'] ) || ! file_is_displayable_image( $target ) ) {
			return null;
		}

		$from   = trailingslashit( dirname( $file ) );
		$dir    = trailingslashit( dirname( $target ) );
		$copied = array();
		$sizes  = array();

		foreach ( $meta['sizes'] as $name => $size ) {
			$new = is_array( $size ) ? $this->copy_sibling( $from, (string) ( $size['file'] ?? '' ), $dir, $copied ) : '';

			if ( '' !== $new ) {
				$sizes[ sanitize_key( (string) $name ) ] = array(
					'file'      => $new,
					'width'     => (int) ( $size['width'] ?? 0 ),
					'height'    => (int) ( $size['height'] ?? 0 ),
					'mime-type' => (string) wp_check_filetype( $new )['type'],
					'filesize'  => (int) filesize( $dir . $new ),
				);
			}
		}

		if ( array() === $sizes ) {
			return null;
		}

		$metadata = array(
			'width'      => (int) ( $meta['width'] ?? 0 ),
			'height'     => (int) ( $meta['height'] ?? 0 ),
			'file'       => _wp_relative_upload_path( $target ),
			'filesize'   => (int) filesize( $target ),
			'sizes'      => $sizes,
			'image_meta' => map_deep( is_array( $meta['image_meta'] ?? null ) ? $meta['image_meta'] : array(), 'sanitize_text_field' ),
		);

		$original = $this->copy_sibling( $from, (string) ( $meta['original_image'] ?? '' ), $dir, $copied );

		if ( '' !== $original ) {
			$metadata['original_image'] = $original;
		}

		return $metadata;
	}

	/**
	 * Copy one packaged file into the upload directory under a free name.
	 *
	 * @since 0.2.0
	 *
	 * @param string               $from   Package-relative directory of the original, trailing-slashed.
	 * @param string               $name   File name from the metadata.
	 * @param string               $dir    Upload directory, trailing-slashed.
	 * @param array<string,string> $copied Names already copied, old => new; sizes can share a file.
	 * @return string The name it was saved under, or '' when it was not.
	 */
	private function copy_sibling( string $from, string $name, string $dir, array &$copied ): string {
		if ( isset( $copied[ $name ] ) ) {
			return $copied[ $name ];
		}

		$real = '' === $name || wp_basename( $name ) !== $name ? '' : $this->package_file( $from . $name );

		if ( '' === $real || ! file_is_displayable_image( $real ) ) {
			return '';
		}

		$new = wp_unique_filename( $dir, sanitize_file_name( $name ) );

		if ( ! copy( $real, $dir . $new ) ) {
			return '';
		}

		$copied[ $name ] = $new;

		return $new;
	}

	/**
	 * Resolve a package-relative media path, refusing anything outside media/.
	 *
	 * @since 0.2.0
	 *
	 * @param string $file Package-relative path.
	 * @return string Absolute readable path, or '' when it is not in the package.
	 */
	private function package_file( string $file ): string {
		$real = realpath( $this->work_dir . $file );
		$root = realpath( $this->work_dir );

		if ( 0 !== strpos( $file, 'media/' ) || 1 === preg_match( '#(^|[/\\\\])\.\.([/\\\\]|$)|\\\\|\0|^[a-zA-Z]:#', $file )
			|| false === $real || false === $root || 0 !== strpos( $real, trailingslashit( $root ) ) || ! is_readable( $real ) ) {
			return '';
		}

		return $real;
	}
}
