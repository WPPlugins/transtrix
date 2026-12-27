<?php
/**
 * Signs and verifies the requests one site sends another.
 *
 * @package Transtrix
 */

namespace Transtrix\Transport;

use WP_Error;

defined( 'ABSPATH' ) || exit;

/**
 * The connection key's secret never travels after it is copied: every request
 * carries an HMAC over what it asks for instead.
 *
 * The signature covers the method, the route, the query, the time, a nonce and
 * a hash of the body, so a captured request cannot be replayed against another
 * route, with another offset, or with other bytes.
 *
 * @since 1.0.0
 */
class Request_Signer {

	/**
	 * Seconds a request's clock may differ from this site's.
	 */
	const WINDOW = 300;

	const HEADER_KEY       = 'X-Transtrix-Key';
	const HEADER_TIME      = 'X-Transtrix-Time';
	const HEADER_NONCE     = 'X-Transtrix-Nonce';
	const HEADER_SIGNATURE = 'X-Transtrix-Signature';

	/**
	 * The headers that sign one request.
	 *
	 * @param string               $key_id Key id.
	 * @param string               $secret Key secret.
	 * @param string               $method HTTP method.
	 * @param string               $route  REST route, e.g. /transtrix/v1/receive/chunk.
	 * @param array<string,scalar> $query  Query arguments.
	 * @param string               $body   Raw request body.
	 * @param int|null             $time   Unix time; now when null.
	 * @param string|null          $nonce  Nonce; random when null.
	 * @return array<string,string>
	 */
	public static function headers( string $key_id, string $secret, string $method, string $route, array $query, string $body, ?int $time = null, ?string $nonce = null ): array {
		$time  = null === $time ? time() : $time;
		$nonce = null === $nonce ? bin2hex( random_bytes( 16 ) ) : $nonce;

		return array(
			self::HEADER_KEY       => $key_id,
			self::HEADER_TIME      => (string) $time,
			self::HEADER_NONCE     => $nonce,
			self::HEADER_SIGNATURE => self::signature( $secret, $method, $route, $query, $body, $time, $nonce ),
		);
	}

	/**
	 * The HMAC for one request.
	 *
	 * @param string               $secret Key secret.
	 * @param string               $method HTTP method.
	 * @param string               $route  REST route.
	 * @param array<string,scalar> $query  Query arguments.
	 * @param string               $body   Raw request body.
	 * @param int                  $time   Unix time.
	 * @param string               $nonce  Nonce.
	 * @return string Lowercase hex.
	 */
	public static function signature( string $secret, string $method, string $route, array $query, string $body, int $time, string $nonce ): string {
		$pairs = array();

		foreach ( $query as $name => $value ) {
			$pairs[ (string) $name ] = (string) $value;
		}

		// Sorted, so both sites build the same string whatever order the arguments arrived in.
		ksort( $pairs );

		$message = implode(
			"\n",
			array(
				strtoupper( $method ),
				'/' . trim( $route, '/' ),
				http_build_query( $pairs, '', '&', PHP_QUERY_RFC3986 ),
				(string) $time,
				$nonce,
				hash( 'sha256', $body ),
			)
		);

		return hash_hmac( 'sha256', $message, $secret );
	}

	/**
	 * Check a request's signature and clock.
	 *
	 * Replay is the caller's to refuse: a nonce is only "seen before" against
	 * storage this class does not have.
	 *
	 * @param string               $secret    Key secret.
	 * @param string               $method    HTTP method.
	 * @param string               $route     REST route.
	 * @param array<string,scalar> $query     Query arguments.
	 * @param string               $body      Raw request body.
	 * @param string               $time      The time header.
	 * @param string               $nonce     The nonce header.
	 * @param string               $signature The signature header.
	 * @param int|null             $now       This site's time; now when null.
	 * @return true|WP_Error
	 */
	public static function verify( string $secret, string $method, string $route, array $query, string $body, string $time, string $nonce, string $signature, ?int $now = null ) {
		$now = null === $now ? time() : $now;

		if ( '' === $secret || ! ctype_digit( $time ) || ! preg_match( '/^[a-f0-9]{32}$/', $nonce ) || ! preg_match( '/^[a-f0-9]{64}$/', $signature ) ) {
			return new WP_Error( 'transtrix_signature_invalid', __( 'The other site could not prove it holds the connection key.', 'transtrix' ) );
		}

		if ( abs( $now - (int) $time ) > self::WINDOW ) {
			return new WP_Error( 'transtrix_clock_skew', __( 'The two sites’ clocks differ by more than five minutes. Ask the host of either site to correct its server time.', 'transtrix' ) );
		}

		if ( ! hash_equals( self::signature( $secret, $method, $route, $query, $body, (int) $time, $nonce ), $signature ) ) {
			return new WP_Error( 'transtrix_signature_invalid', __( 'The other site could not prove it holds the connection key.', 'transtrix' ) );
		}

		return true;
	}
}
