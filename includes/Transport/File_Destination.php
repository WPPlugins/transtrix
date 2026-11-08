<?php
/**
 * The package stays here and is downloaded.
 *
 * @package Transtrix
 */

namespace Transtrix\Transport;

use Transtrix\Package\Package_Store;
use WP_Error;

defined( 'ABSPATH' ) || exit;

/**
 * The only destination that ships today.
 *
 * @since 0.1.0
 */
class File_Destination implements Destination {

	/**
	 * Stable id.
	 *
	 * @since 0.1.0
	 *
	 * @return string
	 */
	public function id(): string {
		return 'file';
	}

	/**
	 * Human label.
	 *
	 * @since 0.1.0
	 *
	 * @return string
	 */
	public function label(): string {
		return __( 'Download a file', 'transtrix' );
	}

	/**
	 * The package is already in the store, so this only reports where.
	 *
	 * @since 0.1.0
	 *
	 * @param string              $path Package path.
	 * @param array<string,mixed> $meta Package id, kind, size.
	 * @return array<string,mixed>|WP_Error
	 */
	public function write( string $path, array $meta ) {
		if ( ! is_readable( $path ) ) {
			return new WP_Error( 'transtrix_package_missing', __( 'The finished package could not be found. Export it again.', 'transtrix' ) );
		}

		$package_id = isset( $meta['package_id'] ) ? (string) $meta['package_id'] : '';

		return array(
			'destination' => $this->id(),
			'package_id'  => $package_id,
			'bytes'       => (int) filesize( $path ),
			'stored_in'   => Package_Store::DIRNAME,
		);
	}
}
