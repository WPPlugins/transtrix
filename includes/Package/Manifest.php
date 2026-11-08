<?php
/**
 * Package manifest.
 *
 * @package Transtrix
 */

namespace Transtrix\Package;

defined( 'ABSPATH' ) || exit;

/**
 * Everything about a package except its content: where it came from, what it
 * holds, and a checksum per content file.
 *
 * @since 0.1.0
 */
class Manifest {

	/**
	 * Package format version.
	 *
	 * Bumped when the on-disk layout changes incompatibly. A reader refuses a
	 * package whose format is newer than the one it understands.
	 */
	const FORMAT_VERSION = 1;

	/**
	 * A selective, module-built package.
	 */
	const KIND_MODULE = 'module';

	/**
	 * A whole-site archive.
	 */
	const KIND_FULL_SITE = 'full-site';

	/**
	 * Manifest data.
	 *
	 * @var array<string,mixed>
	 */
	private $data;

	/**
	 * Constructor.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $data Manifest data.
	 */
	public function __construct( array $data = array() ) {
		$this->data = array_merge(
			array(
				'format_version' => self::FORMAT_VERSION,
				// What built this package. A reader that does not check finds
				// a whole-site archive where it expected posts.json and reports
				// a corrupt package instead of the truth.
				'kind'           => self::KIND_MODULE,
				'generated_at'   => gmdate( 'c' ),
				'plugin_version' => defined( 'TRANSTRIX_VERSION' ) ? TRANSTRIX_VERSION : '0.0.0',
				'wp_version'     => get_bloginfo( 'version' ),
				'source_url'     => home_url(),
				'module_id'      => '',
				'counts'         => array(),
				'checksums'      => array(),
			),
			$data
		);
	}

	/**
	 * Record the sha256 of one content file.
	 *
	 * @since 0.1.0
	 *
	 * @param string $relative_path Path inside the package, e.g. 'content/posts.json'.
	 * @param string $contents      The file's bytes.
	 * @return void
	 */
	public function add_checksum( string $relative_path, string $contents ): void {
		$this->add_hash( $relative_path, hash( 'sha256', $contents ) );
	}

	/**
	 * Record a checksum already computed, for a file added by path.
	 *
	 * @since 0.1.0
	 *
	 * @param string $relative_path Path inside the package.
	 * @param string $sha256        Hex SHA-256.
	 * @return void
	 */
	public function add_hash( string $relative_path, string $sha256 ): void {
		$this->data['checksums'][ $relative_path ] = $sha256;
	}

	/**
	 * Set a manifest field.
	 *
	 * @since 0.1.0
	 *
	 * @param string $key   Field name.
	 * @param mixed  $value Value.
	 * @return void
	 */
	public function set( string $key, $value ): void {
		$this->data[ $key ] = $value;
	}

	/**
	 * Read a manifest field.
	 *
	 * @since 0.1.0
	 *
	 * @param string $key     Field name.
	 * @param mixed  $fallback Fallback when unset.
	 * @return mixed
	 */
	public function get( string $key, $fallback = null ) {
		return array_key_exists( $key, $this->data ) ? $this->data[ $key ] : $fallback;
	}

	/**
	 * The whole manifest as an array.
	 *
	 * @since 0.1.0
	 *
	 * @return array<string,mixed>
	 */
	public function to_array(): array {
		return $this->data;
	}

	/**
	 * Rebuild from a decoded manifest.json.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $data Decoded data.
	 * @return Manifest
	 */
	public static function from_array( array $data ): Manifest {
		return new self( $data );
	}

	/**
	 * Verify every recorded checksum against files on disk.
	 *
	 * @since 0.1.0
	 *
	 * @param string            $dir     Directory the package was extracted into.
	 * @param array<int,string> $skipped Entries deliberately left unextracted.
	 * @return bool True when every recorded file is present and unmodified.
	 */
	public function verify_checksums( string $dir, array $skipped = array() ): bool {
		$checksums = $this->get( 'checksums', array() );

		if ( ! is_array( $checksums ) || array() === $checksums ) {
			return false;
		}

		$base = realpath( $dir );

		foreach ( $checksums as $relative_path => $expected ) {
			if ( in_array( (string) $relative_path, $skipped, true ) ) {
				continue;
			}

			// The key comes from the package: one that resolves outside it (../, /dev/zero) is refused, not hashed.
			$path = realpath( trailingslashit( $dir ) . $relative_path );

			if ( false === $base || false === $path || 0 !== strpos( $path, trailingslashit( $base ) ) || ! is_file( $path ) || ! is_readable( $path ) ) {
				return false;
			}

			if ( ! hash_equals( (string) $expected, (string) hash_file( 'sha256', $path ) ) ) {
				return false;
			}
		}

		return true;
	}
}
