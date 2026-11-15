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
 * The generated sizes travel too: copying them on the target takes
 * milliseconds, rebuilding them takes seconds per image.
 *
 * @since 0.1.0
 * @since 0.2.0 Generated sizes and the image metadata travel with the original.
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
	 * @since 0.1.0
	 * @since 0.2.0 Also collects the generated sizes and their metadata.
	 * @since 0.3.0 Records the source URL and upload sub-directory.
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
		$subdir        = dirname( (string) get_post_meta( $attachment_id, '_wp_attached_file', true ) );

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
			// Where it lived, so a link to it can follow it and a protected
			// directory can keep it.
			'url'           => (string) wp_get_attachment_url( $attachment_id ),
			'subdir'        => '.' === $subdir ? '' : $subdir,
		);

		$metadata = $this->add_sizes( $attachment_id, $file );

		if ( null !== $metadata ) {
			$this->records[ $attachment_id ]['metadata'] = $metadata;
		}

		return true;
	}

	/**
	 * Collect the files named in an image's metadata, beside the original.
	 *
	 * A size whose file is gone is left out, so the target rebuilds it.
	 *
	 * @since 0.2.0
	 *
	 * @param int    $attachment_id Attachment id.
	 * @param string $file          Absolute path of the attached file.
	 * @return array<string,mixed>|null Metadata to ship, or null when there are no sizes.
	 */
	private function add_sizes( int $attachment_id, string $file ): ?array {
		$meta = wp_get_attachment_metadata( $attachment_id );

		if ( ! is_array( $meta ) || empty( $meta['sizes'] ) ) {
			return null;
		}

		$dir   = trailingslashit( dirname( $file ) );
		$sizes = array();

		foreach ( $meta['sizes'] as $name => $size ) {
			if ( is_array( $size ) && $this->add_sibling( $attachment_id, $dir, (string) ( $size['file'] ?? '' ) ) ) {
				$sizes[ $name ] = $size;
			}
		}

		if ( array() === $sizes ) {
			return null;
		}

		// The unscaled upload behind a "-scaled" original; the attached file itself when there is none.
		$original = wp_basename( (string) wp_get_original_image_path( $attachment_id ) );

		return array(
			'width'          => (int) $meta['width'],
			'height'         => (int) $meta['height'],
			'sizes'          => $sizes,
			'original_image' => wp_basename( $file ) !== $original && $this->add_sibling( $attachment_id, $dir, $original ) ? $original : '',
			'image_meta'     => $meta['image_meta'],
		);
	}

	/**
	 * Collect one file that sits beside the original.
	 *
	 * @since 0.2.0
	 *
	 * @param int    $attachment_id Attachment id.
	 * @param string $dir           Trailing-slashed directory of the original.
	 * @param string $name          File name from the metadata.
	 * @return bool Whether the file is in the package.
	 */
	private function add_sibling( int $attachment_id, string $dir, string $name ): bool {
		if ( '' === $name || wp_basename( $name ) !== $name ) {
			return false;
		}

		$relative_path = 'media/' . $attachment_id . '/' . $name;

		// Sizes with the same dimensions share one file.
		if ( isset( $this->files[ $relative_path ] ) ) {
			return true;
		}

		$sha256 = is_readable( $dir . $name ) ? hash_file( 'sha256', $dir . $name ) : false;

		if ( false === $sha256 ) {
			return false;
		}

		$this->files[ $relative_path ] = array(
			'path'   => $dir . $name,
			'sha256' => $sha256,
		);

		return true;
	}

	/**
	 * Whether an attachment has already been collected.
	 *
	 * @since 0.1.0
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
	 * @since 0.1.0
	 *
	 * @return array<int,array<string,mixed>>
	 */
	public function records(): array {
		return array_values( $this->records );
	}

	/**
	 * The collected files, keyed by package-relative path.
	 *
	 * @since 0.1.0
	 *
	 * @return array<string,array{path:string,sha256:string}>
	 */
	public function files(): array {
		return $this->files;
	}
}
