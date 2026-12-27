<?php
/**
 * Takes a package in, whole or in pieces, and stores it.
 *
 * @package Transtrix
 */

namespace Transtrix\Transport;

use Transtrix\Package\Package_Reader;
use Transtrix\Package\Package_Store;
use Transtrix\Plugin;
use Transtrix\Rest\Upload_Validator;
use Transtrix\Runner\Job_Store;
use WP_Error;

defined( 'ABSPATH' ) || exit;

/**
 * One way in for a package, whoever carries it.
 *
 * A browser upload and another site's delivery both end here, so a received
 * package is an uploaded package: same validation, same store, same History
 * row, same review before anything is written. Who may send is the caller's
 * question (a logged-in user, or a connection key); this class never asks.
 *
 * @since 1.0.0
 */
class Inbox {

	/**
	 * Largest piece a sending site is asked for.
	 */
	const MAX_CHUNK = 8 * MB_IN_BYTES;

	/**
	 * Smallest piece worth sending.
	 */
	const MIN_CHUNK = 256 * KB_IN_BYTES;

	/**
	 * Refuse a piece before any ownership or key question is asked.
	 *
	 * @param int    $offset Where this piece starts.
	 * @param int    $total  Size of the whole file.
	 * @param string $name   File name the sender gave.
	 * @return WP_Error|null
	 */
	public static function refuse( int $offset, int $total, string $name ): ?WP_Error {
		if ( $total > Upload_Validator::MAX_BYTES ) {
			return self::error( 'transtrix_upload_too_large', __( 'The package is larger than this site accepts. Ask your host to raise the upload limit.', 'transtrix' ), 413 );
		}

		if ( 0 === $offset && '.zip' !== strtolower( substr( $name, -4 ) ) ) {
			return self::error( 'transtrix_upload_not_zip', __( 'Choose a .zip file and try again.', 'transtrix' ) );
		}

		return null;
	}

	/**
	 * Take one piece of a package.
	 *
	 * Pieces arrive in order and are appended to a part file. The offset is the
	 * source of truth: a piece that does not start where the part file ends is
	 * answered with how much has arrived, so the sender carries on from there.
	 *
	 * @param string               $upload_id Id the package will be stored under.
	 * @param int                  $offset    Where this piece starts.
	 * @param int                  $total     Size of the whole file.
	 * @param string               $name      File name the sender gave.
	 * @param resource             $piece     Readable stream holding this piece.
	 * @param callable|null        $allow     Given the stored path, returns true or a WP_Error that refuses the package.
	 * @param array<string,scalar> $extra     Fields to add to the History row.
	 * @return array<string,mixed>|WP_Error `received` while pieces are missing; the stored package once whole.
	 */
	public static function take( string $upload_id, int $offset, int $total, string $name, $piece, ?callable $allow = null, array $extra = array() ) {
		$refused = self::refuse( $offset, $total, $name );

		if ( null !== $refused ) {
			return $refused;
		}

		if ( 0 === $offset ) {
			// The same file was sent before and is still stored: use it rather
			// than writing another copy.
			$stored = Package_Store::path( $upload_id );

			if ( ! is_wp_error( $stored ) && is_file( $stored ) && filesize( $stored ) === $total ) {
				return self::describe( $stored, $upload_id, $name, $allow, $extra );
			}
		}

		$part = self::part( $upload_id );

		if ( is_wp_error( $part ) ) {
			return $part;
		}

		$have = self::received( $upload_id );

		if ( $offset !== $have ) {
			return new WP_Error(
				'transtrix_upload_out_of_order',
				__( 'The upload was interrupted. Upload the file again.', 'transtrix' ),
				array(
					'status'   => 409,
					'received' => $have,
				)
			);
		}

		// phpcs:disable WordPress.WP.AlternativeFunctions -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.
		$out = fopen( $part, 'ab' );

		if ( false === $out || ! is_resource( $piece ) ) {
			return self::error( 'transtrix_upload_write_failed', __( 'The file could not be saved on this site. Check that the uploads folder is writable.', 'transtrix' ), 500 );
		}

		stream_copy_to_stream( $piece, $out );
		fclose( $out );
		// phpcs:enable

		$have = self::received( $upload_id );

		if ( $have > $total ) {
			wp_delete_file( $part );
			$error = self::error( 'transtrix_upload_out_of_order', __( 'The upload was interrupted. Upload the file again.', 'transtrix' ), 409 );
			Job_Store::fail_upload( $upload_id, $error->get_error_message() );

			return $error;
		}

		Job_Store::upload_sent( $upload_id, sanitize_file_name( $name ), $have, $total );

		if ( $have < $total ) {
			return array( 'received' => $have );
		}

		$accepted = self::store( $part, $name, $upload_id, $allow, $extra );

		if ( is_wp_error( $accepted ) ) {
			wp_delete_file( $part );
			Job_Store::fail_upload( $upload_id, $accepted->get_error_message() );
		}

		return $accepted;
	}

	/**
	 * Validate a complete file and move it into the store.
	 *
	 * @param string               $tmp        Path to the complete file.
	 * @param string               $name       File name the sender gave.
	 * @param string               $package_id Id to store it under; a new one when empty.
	 * @param callable|null        $allow      See take().
	 * @param array<string,scalar> $extra      Fields to add to the History row.
	 * @return array<string,mixed>|WP_Error
	 */
	public static function store( string $tmp, string $name, string $package_id = '', ?callable $allow = null, array $extra = array() ) {
		$valid = ( new Upload_Validator() )->validate(
			array(
				'tmp_name' => $tmp,
				'name'     => $name,
			)
		);

		if ( is_wp_error( $valid ) ) {
			return $valid;
		}

		$package_id = '' !== $package_id ? $package_id : Package_Store::new_id();
		$stored     = Package_Store::put( $tmp, $package_id );

		if ( is_wp_error( $stored ) ) {
			return self::error( (string) $stored->get_error_code(), $stored->get_error_message(), 500 );
		}

		return self::describe( $stored, $package_id, $name, $allow, $extra );
	}

	/**
	 * Bytes of an upload that have arrived so far.
	 *
	 * @param string $upload_id Upload id.
	 * @return int
	 */
	public static function received( string $upload_id ): int {
		$part = self::part( $upload_id );

		if ( is_wp_error( $part ) ) {
			return 0;
		}

		clearstatcache( true, $part );

		return file_exists( $part ) ? (int) filesize( $part ) : 0;
	}

	/**
	 * Drop what has arrived of an upload that will not finish.
	 *
	 * @param string $upload_id Upload id.
	 * @return void
	 */
	public static function discard( string $upload_id ): void {
		$part = self::part( $upload_id );

		if ( ! is_wp_error( $part ) && file_exists( $part ) ) {
			wp_delete_file( $part );
		}
	}

	/**
	 * The newest package another site delivered that has not been imported yet.
	 *
	 * An import takes over its upload's History row, so a row that is still an
	 * upload is one nobody has acted on.
	 *
	 * @return array<string,mixed>|null
	 */
	public static function latest_arrival(): ?array {
		foreach ( Job_Store::recent( Job_Store::LIMIT ) as $record ) {
			if ( 'upload' !== ( $record['type'] ?? '' ) || 'complete' !== ( $record['status'] ?? '' ) || empty( $record['received_from'] ) ) {
				continue;
			}

			if ( ! Package_Store::exists( (string) $record['package_id'] ) ) {
				continue;
			}

			$kind   = (string) ( $record['kind'] ?? 'module' );
			$module = 'full-site' === $kind ? null : Plugin::instance()->modules()->get( (string) ( $record['module_id'] ?? '' ) );

			return array(
				'job_id'     => (string) $record['id'],
				'package_id' => (string) $record['package_id'],
				'kind'       => $kind,
				// A module package whose plugin is not active here can only wait or be deleted.
				'missing'    => 'full-site' !== $kind && ( null === $module || ! $module->is_available() ) ? ( null === $module ? (string) ( $record['module_id'] ?? '' ) : $module->label() ) : '',
				'module_id'  => (string) ( $record['module_id'] ?? '' ),
				'filename'   => (string) ( $record['package_name'] ?? '' ),
				'size'       => (int) ( $record['size'] ?? 0 ),
				'from'       => (string) $record['received_from'],
				'at'         => (string) ( $record['finished_at'] ?? '' ),
			);
		}

		return null;
	}

	/**
	 * How far an upload that is still arriving has got.
	 *
	 * @param string $upload_id Upload id.
	 * @return array{upload_id:string,received:int,total:int}|null
	 */
	public static function incoming( string $upload_id ): ?array {
		if ( '' === $upload_id ) {
			return null;
		}

		foreach ( Job_Store::recent( Job_Store::LIMIT ) as $record ) {
			if ( 'upload' === ( $record['type'] ?? '' ) && $upload_id === (string) $record['package_id'] && 'running' === ( $record['status'] ?? '' ) ) {
				return array(
					'upload_id' => $upload_id,
					'received'  => (int) ( $record['done'] ?? 0 ),
					'total'     => (int) ( $record['total'] ?? 0 ),
				);
			}
		}

		return null;
	}

	/**
	 * The part file an upload is collected in.
	 *
	 * An abandoned one is swept after a day (Package_Store::sweep_parts) or
	 * deleted with its failed History row.
	 *
	 * @param string $upload_id Upload id.
	 * @return string|WP_Error
	 */
	private static function part( string $upload_id ) {
		if ( ! preg_match( '/^[a-f0-9]{32}$/', $upload_id ) ) {
			return self::error( 'transtrix_upload_missing', __( 'Part of the file did not arrive. Try again.', 'transtrix' ) );
		}

		$dir = Package_Store::dir();

		if ( is_wp_error( $dir ) ) {
			return self::error( (string) $dir->get_error_code(), $dir->get_error_message(), 500 );
		}

		return $dir . $upload_id . '.part';
	}

	/**
	 * Read what a stored package is, record it, and report it.
	 *
	 * The kind decides which screen the package goes to. Reading it here is one
	 * entry out of the zip, and it saves the UI from guessing by file name.
	 *
	 * @param string               $stored     Stored path.
	 * @param string               $package_id Package id.
	 * @param string               $name       File name the sender gave.
	 * @param callable|null        $allow      See take().
	 * @param array<string,scalar> $extra      Fields to add to the History row.
	 * @return array<string,mixed>|WP_Error
	 */
	private static function describe( string $stored, string $package_id, string $name, ?callable $allow, array $extra ) {
		$manifest = Package_Reader::peek( $stored );
		$allowed  = is_wp_error( $manifest ) || null === $allow ? $manifest : $allow( $stored );

		if ( is_wp_error( $allowed ) ) {
			Package_Store::delete( $package_id );

			return is_wp_error( $manifest ) ? self::error( (string) $manifest->get_error_code(), $manifest->get_error_message() ) : $allowed;
		}

		Job_Store::record_upload( $package_id, sanitize_file_name( $name ), $manifest, $extra );

		return array(
			'package_id' => $package_id,
			'filename'   => sanitize_file_name( $name ),
			'size'       => (int) filesize( $stored ),
			'kind'       => (string) $manifest['kind'],
			'layers'     => isset( $manifest['layers'] ) ? (array) $manifest['layers'] : array(),
		);
	}

	/**
	 * An error carrying the HTTP status a REST adapter should answer with.
	 *
	 * @param string $code    Machine-readable code.
	 * @param string $message Human message.
	 * @param int    $status  HTTP status.
	 * @return WP_Error
	 */
	private static function error( string $code, string $message, int $status = 400 ): WP_Error {
		return new WP_Error( $code, $message, array( 'status' => $status ) );
	}
}
