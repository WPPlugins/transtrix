<?php
/**
 * Opens and validates a package zip.
 *
 * @package Transtrix
 */

namespace Transtrix\Package;

use WP_Error;
use ZipArchive;

defined( 'ABSPATH' ) || exit;

/**
 * Reads a package, refusing anything it cannot vouch for.
 *
 * Extraction is the highest-risk operation this plugin performs: a package is
 * an arbitrary archive. Every entry name is checked before extraction, and the
 * entry list is an allow-list rather than whatever the zip happens to contain.
 *
 * @since 0.1.0
 */
class Package_Reader {

	/**
	 * Exact entry names a package is allowed to contain.
	 */
	const ALLOWED_ENTRIES = array( 'manifest.json', 'content/posts.json', 'content/media.json', 'content/terms.json', 'content/settings.json', 'content/payload.json' );

	/**
	 * Directory prefixes a package may put files under.
	 */
	const ALLOWED_PREFIXES = array( 'media/' );

	/**
	 * Extra prefixes only a whole-site archive may use.
	 */
	const FULL_SITE_PREFIXES = array( 'db/', 'files/' );

	/**
	 * Most bytes extraction will write, counted as they are read, not as the zip claims.
	 */
	const MAX_EXTRACTED_BYTES = 2147483648;

	/**
	 * Path to the package zip.
	 *
	 * @var string
	 */
	private $path;

	/**
	 * Directory the package was extracted into.
	 *
	 * @var string
	 */
	private $work_dir = '';

	/**
	 * The parsed manifest.
	 *
	 * @var Manifest|null
	 */
	private $manifest = null;

	/**
	 * Constructor.
	 *
	 * @since 0.1.0
	 *
	 * @param string $path Path to the package zip.
	 */
	public function __construct( string $path ) {
		$this->path = $path;
	}

	/**
	 * Read just the manifest, without extracting anything.
	 *
	 * The validate() method below extracts every entry to a working directory, which is
	 * right for a module package of a few megabytes and wrong for a whole-site
	 * archive: it would need a second copy of the site on disk before deciding
	 * what to do with it. A restore needs to know the kind first, and that is
	 * one entry.
	 *
	 * @since 0.1.0
	 *
	 * @param string $path Package path.
	 * @return array<string,mixed>|WP_Error
	 */
	public static function peek( string $path ) {
		if ( ! is_readable( $path ) ) {
			return new WP_Error( 'transtrix_package_unreadable', __( 'The package file could not be read.', 'transtrix' ) );
		}

		$zip = new ZipArchive();

		if ( true !== $zip->open( $path ) ) {
			return new WP_Error( 'transtrix_package_not_zip', __( 'The package is not a readable .zip file.', 'transtrix' ) );
		}

		$raw = $zip->getFromName( 'manifest.json' );

		$zip->close();

		if ( false === $raw ) {
			return new WP_Error( 'transtrix_manifest_missing', __( 'This file is not a Transtrix package.', 'transtrix' ) );
		}

		$decoded = json_decode( $raw, true );

		if ( ! is_array( $decoded ) ) {
			return new WP_Error( 'transtrix_manifest_invalid', __( 'This package is damaged and cannot be read. Export it again.', 'transtrix' ) );
		}

		if ( (int) ( isset( $decoded['format_version'] ) ? $decoded['format_version'] : 0 ) > Manifest::FORMAT_VERSION ) {
			return new WP_Error(
				'transtrix_package_too_new',
				__( 'This package was built by a newer version of Transtrix. Update the plugin and try again.', 'transtrix' )
			);
		}

		if ( ! isset( $decoded['kind'] ) ) {
			$decoded['kind'] = Manifest::KIND_MODULE;
		}

		return $decoded;
	}

	/**
	 * The module a package was exported by, from its manifest.
	 *
	 * Its reference hints are the only ones that can rewrite its ids: importing
	 * a WP Travel Engine package with the core module's hints leaves every
	 * package, gallery and service id pointing at the source site.
	 *
	 * @since 0.1.0
	 *
	 * @param string $path Package path.
	 * @return string Empty when the manifest does not say.
	 */
	public static function module_id( string $path ): string {
		$manifest = self::peek( $path );

		return is_array( $manifest ) && isset( $manifest['module_id'] ) ? sanitize_key( (string) $manifest['module_id'] ) : '';
	}

	/**
	 * Extract and validate the package.
	 *
	 * @since 0.1.0
	 *
	 * @return true|WP_Error
	 */
	public function validate() {
		if ( '' !== $this->work_dir ) {
			return true;
		}

		if ( ! is_readable( $this->path ) ) {
			return new WP_Error( 'transtrix_package_unreadable', __( 'The package file could not be read.', 'transtrix' ) );
		}

		$zip = new ZipArchive();

		if ( true !== $zip->open( $this->path ) ) {
			return new WP_Error( 'transtrix_package_not_zip', __( 'The package is not a readable .zip file.', 'transtrix' ) );
		}

		$peeked = self::peek( $this->path );

		if ( is_wp_error( $peeked ) ) {
			$zip->close();
			return $peeked;
		}

		$prefixes = Manifest::KIND_FULL_SITE === $peeked['kind'] ? array_merge( self::ALLOWED_PREFIXES, self::FULL_SITE_PREFIXES ) : self::ALLOWED_PREFIXES;

		$dir = $this->make_work_dir();

		if ( is_wp_error( $dir ) ) {
			$zip->close();
			return $dir;
		}

		$written = 0;
		$refused = array();

		// phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase -- ZipArchive's own property name.
		$total = $zip->numFiles;

		for ( $i = 0; $i < $total; $i++ ) {
			$entry = $zip->getNameIndex( $i );

			if ( ! is_string( $entry ) || ! $this->is_safe_entry( $entry, $prefixes ) ) {
				continue;
			}

			// Media lands in uploads before the importer vets it, so a file type
			// this site would refuse (a .php) never reaches disk. The importer
			// reports the file type as not allowed. Whole-site files/ carries plugin code by design.
			if ( 0 === strpos( $entry, 'media/' ) && ! wp_check_filetype( $entry )['ext'] ) {
				$refused[] = $entry;
				continue;
			}

			$target = $dir . $entry;

			if ( ! wp_mkdir_p( dirname( $target ) ) ) {
				continue;
			}

			$written = $this->extract_entry( $zip, $entry, $target, $written );

			if ( $written > self::MAX_EXTRACTED_BYTES ) {
				$zip->close();
				$this->work_dir = $dir;
				$this->cleanup();
				return new WP_Error( 'transtrix_package_too_large', __( 'The package expands to more than this site accepts.', 'transtrix' ) );
			}
		}

		$zip->close();

		// From here the extracted copy exists: every refusal removes it, so a
		// rejected package leaves no files behind in the temp directory.
		$this->work_dir = $dir;

		$manifest_path = $dir . 'manifest.json';

		if ( ! is_readable( $manifest_path ) ) {
			$this->cleanup();
			return new WP_Error( 'transtrix_manifest_missing', __( 'This file is not a Transtrix package.', 'transtrix' ) );
		}

		$decoded = json_decode( (string) file_get_contents( $manifest_path ), true ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.

		if ( ! is_array( $decoded ) ) {
			$this->cleanup();
			return new WP_Error( 'transtrix_manifest_invalid', __( 'This package is damaged and cannot be read. Export it again.', 'transtrix' ) );
		}

		$manifest = Manifest::from_array( $decoded );

		if ( (int) $manifest->get( 'format_version', 0 ) > Manifest::FORMAT_VERSION ) {
			$this->cleanup();
			return new WP_Error(
				'transtrix_package_too_new',
				__( 'This package was built by a newer version of Transtrix. Update the plugin and try again.', 'transtrix' )
			);
		}

		if ( ! $manifest->verify_checksums( $dir, $refused ) ) {
			$this->cleanup();
			return new WP_Error( 'transtrix_checksum_mismatch', __( 'This package was damaged in transit. Download or copy it again.', 'transtrix' ) );
		}

		$this->manifest = $manifest;

		return true;
	}

	/**
	 * Open a package an earlier request of the same import already validated.
	 *
	 * Extracting and checksumming again on every step would spend each step's
	 * time on the same work. Only a directory this class made is accepted.
	 *
	 * @since 0.2.0
	 *
	 * @param string $work_dir Directory validate() extracted into.
	 * @return self|WP_Error
	 */
	public static function reopen( string $work_dir ) {
		$store = Package_Store::dir();
		$real  = realpath( $work_dir );

		if ( is_wp_error( $store ) || false === $real || 1 !== preg_match( '#^extract-[A-Za-z0-9]{12}$#', basename( $real ) )
			|| realpath( $store . 'work' ) !== dirname( $real ) || ! is_readable( $real . '/manifest.json' ) ) {
			return new WP_Error( 'transtrix_package_gone', __( 'The unpacked package is no longer on this site. Start the import again.', 'transtrix' ) );
		}

		$decoded = json_decode( (string) file_get_contents( $real . '/manifest.json' ), true ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.

		$reader           = new self( '' );
		$reader->work_dir = trailingslashit( $real );
		$reader->manifest = Manifest::from_array( is_array( $decoded ) ? $decoded : array() );

		return $reader;
	}

	/**
	 * The validated manifest.
	 *
	 * @since 0.1.0
	 *
	 * @return Manifest|null Null when the package has not validated.
	 */
	public function manifest(): ?Manifest {
		return $this->manifest;
	}

	/**
	 * The post records the package carries.
	 *
	 * @since 0.1.0
	 *
	 * @return array<int,array<string,mixed>>
	 */
	public function posts(): array {
		return $this->read_json( 'content/posts.json' );
	}

	/**
	 * Every term the package carries, with its meta and its ancestors.
	 *
	 * Packages written before 1.0.1 hold only terms referenced by id from a
	 * meta value, and no `meta` key.
	 *
	 * @since 0.1.0
	 *
	 * @return array<int,array<string,mixed>>
	 */
	public function terms(): array {
		return $this->read_json( 'content/terms.json' );
	}

	/**
	 * Global settings the module's posts depend on, option name => keys.
	 *
	 * Empty for packages written before settings travelled.
	 *
	 * @since 0.1.0
	 *
	 * @return array<int|string,array<string,mixed>>
	 */
	public function settings(): array {
		return $this->read_json( 'content/settings.json' );
	}

	/**
	 * Hints from other modules the source site applied, hint key => notation.
	 *
	 * Only well-formed string pairs: the package is untrusted input.
	 *
	 * @since 0.4.0
	 *
	 * @return array<string,string>
	 */
	public function hints(): array {
		$hints = null === $this->manifest ? array() : $this->manifest->get( 'hints', array() );

		return is_array( $hints ) ? array_filter( $hints, 'is_string' ) : array();
	}

	/**
	 * The module's own payload. Empty for packages written before it existed.
	 *
	 * @since 0.1.0
	 *
	 * @return array<int|string,mixed>
	 */
	public function payload(): array {
		return $this->read_json( 'content/payload.json' );
	}

	/**
	 * The media records the package carries.
	 *
	 * @since 0.1.0
	 *
	 * @return array<int,array<string,mixed>>
	 */
	public function media(): array {
		return $this->read_json( 'content/media.json' );
	}

	/**
	 * Where the package was extracted, so media files can be read back.
	 *
	 * @since 0.1.0
	 *
	 * @return string Empty string when the package has not validated.
	 */
	public function work_dir(): string {
		return $this->work_dir;
	}

	/**
	 * Decode one JSON file from the extracted package.
	 *
	 * @since 0.1.0
	 *
	 * @param string $relative_path Path inside the package.
	 * @return array<int,array<string,mixed>>
	 */
	private function read_json( string $relative_path ): array {
		if ( '' === $this->work_dir ) {
			return array();
		}

		$path = $this->work_dir . $relative_path;

		if ( ! is_readable( $path ) ) {
			return array();
		}

		$decoded = json_decode( (string) file_get_contents( $path ), true ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.

		return is_array( $decoded ) ? $decoded : array();
	}

	/**
	 * Remove the extracted copy.
	 *
	 * @since 0.1.0
	 *
	 * @return void
	 */
	public function cleanup(): void {
		if ( '' === $this->work_dir ) {
			return;
		}

		self::delete_tree( $this->work_dir );

		$this->work_dir = '';
		$this->manifest = null;
	}

	/**
	 * Delete a directory this class created, deepest first.
	 *
	 * Scoped to the work directory: it only ever contains what is_safe_entry()
	 * allowed through, which is why a recursive delete is safe here and would
	 * not be anywhere else.
	 *
	 * @since 0.1.0
	 *
	 * @param string $dir Directory to remove.
	 * @return void
	 */
	private static function delete_tree( string $dir ): void {
		$entries = glob( trailingslashit( $dir ) . '*' );

		foreach ( is_array( $entries ) ? $entries : array() as $entry ) {
			if ( is_dir( $entry ) ) {
				self::delete_tree( $entry );
				continue;
			}

			wp_delete_file( $entry );
		}

		@rmdir( $dir ); // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged, WordPress.WP.AlternativeFunctions.file_system_operations_rmdir -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.
	}

	/**
	 * Remove extracted copies a request died before cleaning up.
	 *
	 * Every validate() removes its copy when the run ends; one older than a day
	 * was left by a fatal error or a timeout.
	 *
	 * @since 0.1.0
	 *
	 * @return void
	 */
	public static function sweep_stale(): void {
		$store = Package_Store::dir();

		if ( is_wp_error( $store ) ) {
			return;
		}

		foreach ( (array) glob( $store . 'work/extract-*', GLOB_ONLYDIR ) as $dir ) {
			if ( is_string( $dir ) && filemtime( $dir ) < time() - DAY_IN_SECONDS ) {
				self::delete_tree( $dir );
			}
		}
	}

	/**
	 * Whether a zip entry is one we are willing to write to disk.
	 *
	 * The allow-list is the real defence; the traversal checks are the belt to
	 * its braces, because an allow-list is only as good as the next edit to it.
	 *
	 * @since 0.1.0
	 *
	 * @param string   $entry    Entry name from the archive.
	 * @param string[] $prefixes Directory prefixes allowed for this package kind.
	 * @return bool
	 */
	private function is_safe_entry( string $entry, array $prefixes ): bool {
		$allowed = in_array( $entry, self::ALLOWED_ENTRIES, true );

		foreach ( $prefixes as $prefix ) {
			if ( 0 === strpos( $entry, $prefix ) && strlen( $entry ) > strlen( $prefix ) ) {
				$allowed = true;
			}
		}

		if ( ! $allowed ) {
			return false;
		}

		if ( false !== strpos( $entry, '..' ) ) {
			return false;
		}

		if ( 0 === strpos( $entry, '/' ) || 1 === preg_match( '#^[a-zA-Z]:#', $entry ) ) {
			return false;
		}

		return true;
	}

	/**
	 * Stream one entry to disk, stopping once the running total passes the cap.
	 *
	 * @since 0.1.0
	 *
	 * @param ZipArchive $zip     Open archive.
	 * @param string     $entry   Entry name.
	 * @param string     $target  Destination file.
	 * @param int        $written Bytes written so far.
	 * @return int Bytes written so far, including this entry.
	 */
	private function extract_entry( ZipArchive $zip, string $entry, string $target, int $written ): int {
		$in = $zip->getStream( $entry );

		if ( false === $in ) {
			return $written;
		}

		$out = fopen( $target, 'wb' ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fopen -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.

		if ( false === $out ) {
			fclose( $in ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fclose -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.
			return $written;
		}

		while ( ! feof( $in ) && $written <= self::MAX_EXTRACTED_BYTES ) {
			$chunk = fread( $in, 1048576 ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fread -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.

			if ( false === $chunk || '' === $chunk ) {
				break;
			}

			$written += strlen( $chunk );
			fwrite( $out, $chunk ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fwrite -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.
		}

		fclose( $in ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fclose -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.
		fclose( $out ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fclose -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.

		return $written;
	}

	/**
	 * Create a private directory to extract into.
	 *
	 * @since 0.1.0
	 *
	 * @return string|WP_Error Trailing-slashed path, or an error.
	 */
	private function make_work_dir() {
		$store = Package_Store::dir();

		if ( is_wp_error( $store ) ) {
			return $store;
		}

		// Inside the guarded package store, never the server's temp directory outside WordPress.
		$base = $store . 'work/extract-' . wp_generate_password( 12, false, false ) . '/';

		if ( ! wp_mkdir_p( $base ) ) {
			return new WP_Error( 'transtrix_workdir_failed', __( 'A temporary folder could not be created. Check that the uploads folder is writable.', 'transtrix' ) );
		}

		return $base;
	}
}
