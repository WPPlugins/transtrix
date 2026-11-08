<?php
/**
 * Refuses a restore that would break the destination.
 *
 * @package Transtrix
 */

namespace Transtrix\Fullsite;

defined( 'ABSPATH' ) || exit;

/**
 * Reports before anything is written, never during.
 *
 * This is the whole-site equivalent of the selective mode's dry run: the same
 * promise that you find out what will happen while it is still free to change
 * your mind. A restore that fails half way through is not recoverable by an
 * undo, so the checks that can be made up front all are.
 *
 * @since 0.1.0
 */
class Environment_Guard {

	/**
	 * Check an archive's manifest against this site.
	 *
	 * @since 0.1.0
	 * @since 0.2.0 An older PHP on this site warns instead of blocking.
	 *
	 * @param array<string,mixed> $manifest   Archive manifest.
	 * @param int                 $needs_bytes Space the restore needs.
	 * @return array<int,array<string,string>> One entry per finding; empty when clear.
	 */
	public static function check( array $manifest, int $needs_bytes = 0 ): array {
		$source   = isset( $manifest['environment'] ) && is_array( $manifest['environment'] ) ? $manifest['environment'] : array();
		$findings = array();

		$source_php = isset( $source['php'] ) ? (string) $source['php'] : '';

		// By major.minor: a patch release never changes what code runs. A warning,
		// not a blocker: most sites run fine one minor back, and the host is not
		// always the user's to change.
		if ( '' !== $source_php && version_compare( self::minor( PHP_VERSION ), self::minor( $source_php ), '<' ) ) {
			$findings[] = self::finding(
				'php',
				'notice',
				sprintf(
					/* translators: 1: source PHP version, 2: this site's PHP version. */
					__( 'The package was made on PHP %1$s and this site runs PHP %2$s. Most sites still work, but a plugin or theme that needs PHP %1$s may stop working. Updating PHP to %1$s or newer is safer.', 'transtrix' ),
					$source_php,
					PHP_VERSION
				)
			);
		}

		$source_wp = isset( $source['wp'] ) ? (string) $source['wp'] : '';

		if ( '' !== $source_wp && version_compare( self::minor( get_bloginfo( 'version' ) ), self::minor( $source_wp ), '<' ) ) {
			$findings[] = self::finding(
				'wp',
				'blocker',
				sprintf(
					/* translators: 1: source WordPress version, 2: this site's WordPress version. */
					__( 'The package came from WordPress %1$s and this site runs %2$s. Update WordPress first.', 'transtrix' ),
					$source_wp,
					get_bloginfo( 'version' )
				)
			);
		}

		$source_multisite = ! empty( $source['multisite'] );

		if ( is_multisite() !== $source_multisite ) {
			$findings[] = self::finding(
				'multisite',
				'blocker',
				$source_multisite
					? __( 'The package is from a multisite network and this is a single site. Restore it on a multisite network instead.', 'transtrix' )
					: __( 'The package is from a single site and this is a multisite network. Restore it on a single site instead.', 'transtrix' )
			);
		}

		$findings = array_merge( $findings, self::check_prefix( $source ), self::check_disk( $needs_bytes ), self::check_filesystem() );

		return $findings;
	}

	/**
	 * Whether any finding blocks the restore.
	 *
	 * @since 0.1.0
	 *
	 * @param array<int,array<string,string>> $findings Findings.
	 * @return bool
	 */
	public static function blocked( array $findings ): bool {
		foreach ( $findings as $finding ) {
			if ( 'blocker' === $finding['level'] ) {
				return true;
			}
		}

		return false;
	}

	/**
	 * This site's environment, for an archive's manifest.
	 *
	 * @since 0.1.0
	 *
	 * @return array<string,mixed>
	 */
	public static function describe(): array {
		global $wpdb;

		return array(
			'php'       => PHP_VERSION,
			'wp'        => get_bloginfo( 'version' ),
			'mysql'     => $wpdb->db_version(),
			'prefix'    => $wpdb->prefix,
			'multisite' => is_multisite(),
			'home_url'  => home_url(),
			'site_url'  => site_url(),
			// What the tables hold, which WP_HOME and WP_SITEURL hide from the
			// two calls above: those addresses are the ones a restore rewrites.
			'db_home'   => (string) $wpdb->get_var( "SELECT option_value FROM {$wpdb->options} WHERE option_name = 'home'" ), // phpcs:ignore WordPress.DB.DirectDatabaseQuery -- a query WordPress has no API for; nothing to cache.
			'db_site'   => (string) $wpdb->get_var( "SELECT option_value FROM {$wpdb->options} WHERE option_name = 'siteurl'" ), // phpcs:ignore WordPress.DB.DirectDatabaseQuery -- a query WordPress has no API for; nothing to cache.
			'charset'   => $wpdb->charset,
		);
	}

	/**
	 * A differing table prefix is survivable, and worth saying out loud.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $source Source environment.
	 * @return array<int,array<string,string>>
	 */
	private static function check_prefix( array $source ): array {
		global $wpdb;

		$source_prefix = isset( $source['prefix'] ) ? (string) $source['prefix'] : '';

		if ( '' === $source_prefix || $source_prefix === $wpdb->prefix ) {
			return array();
		}

		return array(
			self::finding(
				'prefix',
				'notice',
				sprintf(
					/* translators: 1: source table prefix, 2: this site's table prefix. */
					__( 'The package uses the table prefix %1$s and this site uses %2$s. Tables will be renamed as they are restored.', 'transtrix' ),
					$source_prefix,
					$wpdb->prefix
				)
			),
		);
	}

	/**
	 * Whether there is room to unpack.
	 *
	 * @since 0.1.0
	 *
	 * @param int $needs_bytes Bytes required.
	 * @return array<int,array<string,string>>
	 */
	private static function check_disk( int $needs_bytes ): array {
		if ( $needs_bytes <= 0 ) {
			return array();
		}

		$free = Estimator::free_space( wp_upload_dir( null, false )['basedir'] );

		if ( 0 === $free ) {
			return array(
				self::finding(
					'disk',
					'notice',
					sprintf(
						/* translators: %s: space needed. */
						__( 'This server does not report its free disk space. The restore needs about %s free; check with your host if you are unsure.', 'transtrix' ),
						size_format( (int) ( $needs_bytes * 1.1 ) )
					)
				),
			);
		}

		if ( $free > ( $needs_bytes * 1.1 ) ) {
			return array();
		}

		return array(
			self::finding(
				'disk',
				'blocker',
				sprintf(
					/* translators: 1: space needed, 2: space available. */
					__( 'Not enough disk space to restore. It needs about %1$s and only %2$s is free. Free up space on the server, then open this package again.', 'transtrix' ),
					size_format( (int) ( $needs_bytes * 1.1 ) ),
					size_format( $free )
				)
			),
		);
	}

	/**
	 * Which layers this site can actually take.
	 *
	 * @since 0.1.0
	 *
	 * @return array<int,array<string,string>>
	 */
	private static function check_filesystem(): array {
		// Same reasoning as the restorer: this is a report, not a write, and
		// WP_Filesystem would need credentials to answer it.
		if ( is_writable( dirname( WP_PLUGIN_DIR ) ) && is_writable( dirname( get_theme_root() ) ) ) { // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_is_writable -- a report, not a write; WP_Filesystem needs credentials a REST request does not have.
			return array();
		}

		return array(
			self::finding(
				'filesystem',
				'notice',
				__( 'The themes and plugins folders on this site are not writable, so themes and plugins cannot be restored here. The database and uploads still can.', 'transtrix' )
			),
		);
	}

	/**
	 * A version cut to major.minor.
	 *
	 * @since 0.1.0
	 *
	 * @param string $version Version string.
	 * @return string
	 */
	private static function minor( string $version ): string {
		return implode( '.', array_slice( explode( '.', (string) preg_replace( '/[^0-9.].*$/', '', $version ) ), 0, 2 ) );
	}

	/**
	 * One finding.
	 *
	 * @since 0.1.0
	 *
	 * @param string $code    Machine-readable code.
	 * @param string $level   'blocker' or 'notice'.
	 * @param string $message Human message.
	 * @return array<string,string>
	 */
	private static function finding( string $code, string $level, string $message ): array {
		return array(
			'code'    => $code,
			'level'   => $level,
			'message' => $message,
		);
	}
}
