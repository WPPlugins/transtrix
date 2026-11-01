<?php
/**
 * Gathers attachment files and their meta for a package.
 *
 * @package Transtrix
 */

namespace Transtrix\Media;

defined( 'ABSPATH' ) || exit;

/**
 * Collects attachments into records plus raw bytes.
 *
 * Only the original file travels. Generated sizes are regenerated on the target
 * site, because shipping them doubles the package for files the target can make
 * itself.
 */
class Media_Collector {

	/**
	 * Collected records, keyed by source attachment id.
	 *
	 * @var array<int,array<string,mixed>>
	 */
	private $records = array();

	/**
	 * Source files and their hashes, keyed by the path they take inside the package.
	 *
	 * @var array<string,array{path:string,sha256:string}>
	 */
	private $files = array();

	/**
	 * Collect one attachment.
	 *
	 * @param int $attachment_id Attachment id.
	 * @return true|string True, or a reason it could not be collected.
	 */
	public function add( int $attachment_id ) {
		$post = get_post( $attachment_id );

		if ( ! $post instanceof \WP_Post || 'attachment' !== $post->post_type ) {
			return __( 'This item is not a media file.', 'transtrix' );
		}

		$file = get_attached_file( $attachment_id );

		if ( ! is_string( $file ) || ! is_readable( $file ) ) {
			return __( 'The media file is missing from the server.', 'transtrix' );
		}

		// Hashed from disk and added to the zip by path: holding every file's
		// bytes until the package is written runs a large export out of memory.
		$sha256 = hash_file( 'sha256', $file );

		if ( false === $sha256 ) {
			return __( 'The media file could not be read.', 'transtrix' );
		}

		$filename      = wp_basename( $file );
		$relative_path = 'media/' . $attachment_id . '/' . $filename;

		$this->files[ $relative_path ] = array(
			'path'   => $file,
			'sha256' => $sha256,
		);

		$this->records[ $attachment_id ] = array(
			'id'            => $attachment_id,
			'file'          => $relative_path,
			'filename'      => $filename,
			'mime_type'     => $post->post_mime_type,
			'sha256'        => $sha256,
			'title'         => $post->post_title,
			'caption'       => $post->post_excerpt,
			'description'   => $post->post_content,
			'alt'           => (string) get_post_meta( $attachment_id, '_wp_attachment_image_alt', true ),
			'post_parent'   => (int) $post->post_parent,
			'post_date_gmt' => $post->post_date_gmt,
		);

		return true;
	}

	/**
	 * Whether an attachment has already been collected.
	 *
	 * @param int $attachment_id Attachment id.
	 * @return bool
	 */
	public function has( int $attachment_id ): bool {
		return isset( $this->records[ $attachment_id ] );
	}

	/**
	 * The collected records.
	 *
	 * @return array<int,array<string,mixed>>
	 */
	public function records(): array {
		return array_values( $this->records );
	}

	/**
	 * The collected files, keyed by package-relative path.
	 *
	 * @return array<string,array{path:string,sha256:string}>
	 */
	public function files(): array {
		return $this->files;
	}
}
