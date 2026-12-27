<?php
/**
 * What stands between this site and sending to another one.
 *
 * @package Transtrix
 */

namespace Transtrix\Transport;

defined( 'ABSPATH' ) || exit;

/**
 * Compares the two sites before anything is sent.
 *
 * The receiving site checks a whole-site package again, in full, when its
 * administrator chooses to replace the site. These are the checks worth
 * failing early: the ones that would waste a long send.
 *
 * @since 1.0.0
 */
class Connection_Checks {

	const BLOCKER = 'blocker';
	const NOTICE  = 'notice';

	/**
	 * Free space a package needs on the receiving site, as a multiple of its size.
	 */
	const SPACE_FACTOR = 1.1;

	/**
	 * Findings for sending a package of a given kind and size.
	 *
	 * @param array<string,mixed> $local  This site: version, php, wp, multisite.
	 * @param array<string,mixed> $remote What the other site's hello returned.
	 * @param string              $kind   `module` or `full-site`.
	 * @param int                 $bytes  Package size, 0 while unknown.
	 * @param string              $module Module the package comes from, when it is a module package.
	 * @param string              $label  That module's name, for the message.
	 * @return array<int,array{code:string,level:string,message:string}>
	 */
	public static function findings( array $local, array $remote, string $kind, int $bytes, string $module = '', string $label = '' ): array {
		$findings = array();

		// Said before anything is built or sent, not after the package has travelled.
		if ( 'full-site' !== $kind && '' !== $module && isset( $remote['modules'] ) && is_array( $remote['modules'] ) && ! in_array( $module, $remote['modules'], true ) ) {
			$findings[] = self::finding(
				'module',
				self::BLOCKER,
				sprintf(
					/* translators: %s: name of a plugin, e.g. WooCommerce. */
					__( '%s is not active on the other site, so this content has nowhere to go. Install and activate it there, then connect again.', 'transtrix' ),
					'' !== $label ? $label : $module
				)
			);
		}
		$env = isset( $remote['environment'] ) && is_array( $remote['environment'] ) ? $remote['environment'] : array();

		if ( self::minor( (string) ( $local['version'] ?? '' ) ) !== self::minor( (string) ( $remote['version'] ?? '' ) ) ) {
			$findings[] = self::finding(
				'version',
				self::BLOCKER,
				sprintf(
					/* translators: 1: Transtrix version on this site, 2: Transtrix version on the other site. */
					__( 'The two sites run different versions of Transtrix (%1$s here, %2$s there). Update the older one, then connect again.', 'transtrix' ),
					(string) ( $local['version'] ?? '' ),
					(string) ( $remote['version'] ?? '' )
				)
			);
		}

		$free = (int) ( $remote['free'] ?? 0 );
		// An entire site is stored, then unpacked beside the live one before the swap: twice its size.
		$needs = (int) ceil( $bytes * self::SPACE_FACTOR * ( 'full-site' === $kind ? 2 : 1 ) );

		// Zero means the other host does not report free space, not that it is full.
		if ( $bytes > 0 && $free > 0 && $free < $needs ) {
			$findings[] = self::finding(
				'space',
				self::BLOCKER,
				sprintf(
					'full-site' === $kind
						/* translators: 1: space needed, 2: space free. */
						? __( 'The other site does not have enough free disk space: an entire site needs about %1$s there (the package, then the unpacked site) and it has %2$s. Free some space on that server, then connect again.', 'transtrix' )
						/* translators: 1: space needed, 2: space free. */
						: __( 'The other site does not have enough free space: this needs %1$s and it has %2$s. Free some space there, or send less.', 'transtrix' ),
					size_format( $needs, 1 ),
					size_format( $free, 1 )
				)
			);
		}

		if ( 'full-site' === $kind ) {
			if ( (bool) ( $local['multisite'] ?? false ) !== (bool) ( $env['multisite'] ?? false ) ) {
				$findings[] = self::finding( 'multisite', self::BLOCKER, __( 'One site is a multisite network and the other is not. An entire site can only move between sites of the same kind.', 'transtrix' ) );
			}

			if ( version_compare( self::minor( (string) ( $env['wp'] ?? '' ) ), self::minor( (string) ( $local['wp'] ?? '' ) ), '<' ) ) {
				$findings[] = self::finding(
					'WordPress',
					self::BLOCKER,
					sprintf(
						/* translators: 1: WordPress version on the other site, 2: WordPress version on this site. */
						__( 'The other site runs an older WordPress (%1$s, this site %2$s). Update WordPress there first.', 'transtrix' ),
						(string) ( $env['wp'] ?? '' ),
						(string) ( $local['wp'] ?? '' )
					)
				);
			}
		}

		if ( version_compare( self::minor( (string) ( $env['php'] ?? '' ) ), self::minor( (string) ( $local['php'] ?? '' ) ), '<' ) ) {
			$findings[] = self::finding(
				'php',
				self::NOTICE,
				sprintf(
					/* translators: 1: PHP version on the other site, 2: PHP version on this site. */
					__( 'The other site runs an older PHP (%1$s, this site %2$s). Most sites work the same; a plugin that needs the newer one may not.', 'transtrix' ),
					(string) ( $env['php'] ?? '' ),
					(string) ( $local['php'] ?? '' )
				)
			);
		}

		return $findings;
	}

	/**
	 * Whether any finding stops the send.
	 *
	 * @param array<int,array<string,string>> $findings Findings.
	 * @return bool
	 */
	public static function blocked( array $findings ): bool {
		return in_array( self::BLOCKER, array_column( $findings, 'level' ), true );
	}

	/**
	 * Whether an address is only reachable from this machine or network.
	 *
	 * Such a site may be sent to over plain http: nothing crosses the internet.
	 *
	 * @param string $host Host name.
	 * @return bool
	 */
	public static function is_local( string $host ): bool {
		$host = strtolower( (string) preg_replace( '/:\d+$/', '', $host ) );

		return in_array( $host, array( 'localhost', '127.0.0.1', '::1', '[::1]' ), true ) || (bool) preg_match( '/\.(test|local|localhost|internal)$/', $host );
	}

	/**
	 * A site's address as people say it: the host, with its port when it has one.
	 *
	 * @param string $url Site URL.
	 * @return string
	 */
	public static function host( string $url ): string {
		$host = (string) wp_parse_url( $url, PHP_URL_HOST );
		$port = wp_parse_url( $url, PHP_URL_PORT );

		return '' !== $host && $port ? $host . ':' . $port : $host;
	}

	/**
	 * The major.minor part of a version.
	 *
	 * @param string $version Version string.
	 * @return string
	 */
	private static function minor( string $version ): string {
		return preg_match( '/^(\d+)\.(\d+)/', $version, $match ) ? $match[1] . '.' . $match[2] : '';
	}

	/**
	 * One finding.
	 *
	 * @param string $code    Machine-readable code.
	 * @param string $level   BLOCKER or NOTICE.
	 * @param string $message What the user is told.
	 * @return array{code:string,level:string,message:string}
	 */
	private static function finding( string $code, string $level, string $message ): array {
		return array(
			'code'    => $code,
			'level'   => $level,
			'message' => $message,
		);
	}
}
