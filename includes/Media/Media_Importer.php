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
	 * Constructor.
	 *
	 * @param string $work_dir Trailing-slashed extraction directory.
	 */
	public function __construct( string $work_dir ) {
		$this->work_dir = trailingslashit( $work_dir );
	}

	/**
	 * Import every media record, filling the id map.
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

			$existing = $this->find_by_checksum( (string) ( $record['sha256'] ?? '' ) );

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
	 * @param string $checksum sha256 of the file.
	 * @return int Attachment id, or 0.
	 */
	private function find_by_checksum( string $checksum ): int {
		if ( '' === $checksum ) {
			return 0;
		}

		$found = get_posts(
			array(
				'post_type'              => 'attachment',
				'post_status'            => 'any',
				'posts_per_page'         => 1,
				'fields'                 => 'ids',
				'no_found_rows'          => true,
				'update_post_term_cache' => false,
				'meta_key'               => self::CHECKSUM_META, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- one indexed marker lookup, limit 1.
				'meta_value'             => $checksum, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value -- one indexed marker lookup, limit 1.
			)
		);

		return empty( $found ) ? 0 : (int) $found[0];
	}

	/**
	 * Write the file into the uploads directory and register it.
	 *
	 * @param array<string,mixed> $record One media record.
	 * @return int|\WP_Error New attachment id.
	 */
	private function sideload( array $record ) {
		$file   = (string) ( $record['file'] ?? '' );
		$source = $this->work_dir . $file;
		$real   = realpath( $source );
		$root   = realpath( $this->work_dir );

		if ( 0 !== strpos( $file, 'media/' ) || 1 === preg_match( '#(^|[/\\\\])\.\.([/\\\\]|$)|\\\\|\0|^[a-zA-Z]:#', $file )
			|| false === $real || false === $root || 0 !== strpos( $real, trailingslashit( $root ) ) || ! is_readable( $real ) ) {
			return new \WP_Error( 'transtrix_media_missing', __( 'The package does not contain this media file.', 'transtrix' ) );
		}

		$filename = sanitize_file_name( (string) ( $record['filename'] ?? basename( $file ) ) );
		$type     = wp_check_filetype_and_ext( $real, $filename );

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

		$upload = wp_handle_sideload( $sideload, array( 'test_form' => false ) );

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

		wp_update_attachment_metadata( $attachment_id, wp_generate_attachment_metadata( $attachment_id, $upload['file'] ) );
		// The file's own hash, never the package's claim: a claimed checksum
		// stored on a different file would capture every later honest match.
		update_post_meta( $attachment_id, self::CHECKSUM_META, (string) hash_file( 'sha256', $upload['file'] ) );

		if ( ! empty( $record['alt'] ) ) {
			update_post_meta( $attachment_id, '_wp_attachment_image_alt', wp_slash( (string) $record['alt'] ) );
		}

		return (int) $attachment_id;
	}
}
