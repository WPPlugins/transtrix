<?php
/**
 * The key an administrator creates so another site can send to this one.
 *
 * @package Transtrix
 */

namespace Transtrix\Transport;

use WP_Error;

defined( 'ABSPATH' ) || exit;

/**
 * One key at a time, good for any number of sends until it expires or is cancelled.
 *
 * A key carries one package at a time: release() frees it for the next send
 * once the last one has been stored or imported. Its expiry, chosen in
 * Settings, is the only limit on how long it keeps working, which is why that
 * setting offers short lifetimes. A key can deliver and import; this class
 * must never grow a way to read from the site.
 *
 * The secret is stored as written, because verifying an HMAC needs it. It is
 * kept out of autoload and deleted the moment the key dies.
 *
 * @since 1.0.0
 */
class Connection_Key {

	const OPTION = 'transtrix_receive_key';

	/**
	 * What every key text starts with.
	 */
	const PREFIX = 'ttx-';

	/**
	 * Bad signatures a key survives before it is cancelled.
	 */
	const MAX_FAILURES = 10;

	/**
	 * Lifetimes an administrator may choose, in minutes. Zero never expires:
	 * the key then lives until it is used, cancelled, or receiving is turned off.
	 */
	const LIFETIMES = array( 15, 30, 60, 480, 1440, 0 );

	/**
	 * Lifetime when nothing valid was chosen, in minutes.
	 */
	const DEFAULT_LIFETIME = 60;

	/**
	 * Create a key, replacing any that exists.
	 *
	 * @param int    $user_id   The administrator creating it.
	 * @param string $rest_base This site's REST base as that administrator reached it.
	 * @param int    $minutes   Lifetime; one of LIFETIMES.
	 * @return array<string,mixed> The stored record plus `text`, the key to copy.
	 */
	public static function create( int $user_id, string $rest_base, int $minutes ): array {
		$minutes = in_array( $minutes, self::LIFETIMES, true ) ? $minutes : self::DEFAULT_LIFETIME;
		$record  = array(
			'id'         => bin2hex( random_bytes( 8 ) ),
			'secret'     => bin2hex( random_bytes( 32 ) ),
			'created_by' => $user_id,
			'created_at' => time(),
			// Zero is "never", here and everywhere this field is read.
			'expires_at' => 0 === $minutes ? 0 : time() + $minutes * MINUTE_IN_SECONDS,
			'claimed_by' => '',
			'upload_id'  => '',
			'failures'   => 0,
		);

		update_option( self::OPTION, $record, false );

		$record['text'] = self::encode( $rest_base, $record['id'], $record['secret'] );

		return $record;
	}

	/**
	 * The key text an administrator copies.
	 *
	 * @param string $rest_base Receiving site's REST base.
	 * @param string $id        Key id.
	 * @param string $secret    Key secret.
	 * @return string
	 */
	public static function encode( string $rest_base, string $id, string $secret ): string {
		$json = (string) wp_json_encode(
			array(
				'u' => $rest_base,
				'i' => $id,
				's' => $secret,
			)
		);

		// phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_encode -- a transport encoding for a key the user copies, not obfuscation.
		return self::PREFIX . rtrim( strtr( base64_encode( $json ), '+/', '-_' ), '=' );
	}

	/**
	 * Read a pasted key.
	 *
	 * @param string $text What the user pasted.
	 * @return array{url:string,id:string,secret:string}|WP_Error
	 */
	public static function decode( string $text ) {
		$text  = trim( $text );
		$error = new WP_Error( 'transtrix_key_unreadable', __( 'That doesn’t look like a connection key. Copy it again from the other site.', 'transtrix' ) );

		if ( 0 !== strpos( $text, self::PREFIX ) ) {
			return $error;
		}

		// phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_decode -- see encode().
		$json = base64_decode( strtr( substr( $text, strlen( self::PREFIX ) ), '-_', '+/' ), true );
		$data = false === $json ? null : json_decode( $json, true );

		if ( ! is_array( $data ) || ! isset( $data['u'], $data['i'], $data['s'] ) || ! is_string( $data['u'] ) || ! is_string( $data['i'] ) || ! is_string( $data['s'] ) ) {
			return $error;
		}

		if ( ! preg_match( '#^https?://[^\s/]+#i', $data['u'] ) || ! preg_match( '/^[a-f0-9]{16}$/', $data['i'] ) || ! preg_match( '/^[a-f0-9]{64}$/', $data['s'] ) ) {
			return $error;
		}

		return array(
			'url'    => $data['u'],
			'id'     => $data['i'],
			'secret' => $data['s'],
		);
	}

	/**
	 * The live key, or null when there is none or it has expired.
	 *
	 * @return array<string,mixed>|null
	 */
	public static function current(): ?array {
		$record = get_option( self::OPTION );

		if ( ! is_array( $record ) || empty( $record['id'] ) || empty( $record['secret'] ) ) {
			return null;
		}

		if ( self::past( $record ) ) {
			return null;
		}

		return $record;
	}

	/**
	 * Whether a stored key has passed its expiry and still needs clearing.
	 *
	 * @return array<string,mixed>|null The expired record, for its part file.
	 */
	public static function expired(): ?array {
		$record = get_option( self::OPTION );

		return is_array( $record ) && ! empty( $record['id'] ) && self::past( $record ) ? $record : null;
	}

	/**
	 * Whether a key record has an expiry and is past it.
	 *
	 * Expiry stops new sends, not one already under way: a key busy with a
	 * send or its import keeps working until that finishes, for at most a day
	 * past its expiry (the same day an unfinished part file is kept).
	 *
	 * @param array<string,mixed> $record Key record.
	 * @return bool
	 */
	private static function past( array $record ): bool {
		$expires_at = (int) ( $record['expires_at'] ?? 0 );

		if ( $expires_at <= 0 || time() < $expires_at ) {
			return false;
		}

		return ! self::busy( $record ) || time() >= $expires_at + DAY_IN_SECONDS;
	}

	/**
	 * Whether a key is part way through a send or its import.
	 *
	 * @param array<string,mixed> $record Key record.
	 * @return bool
	 */
	private static function busy( array $record ): bool {
		return '' !== (string) ( $record['upload_id'] ?? '' ) || '' !== (string) ( $record['package_id'] ?? '' );
	}

	/**
	 * Merge fields into the live key.
	 *
	 * @param array<string,mixed> $fields Fields to set.
	 * @return void
	 */
	public static function update( array $fields ): void {
		$record = self::current();

		if ( null !== $record ) {
			update_option( self::OPTION, array_merge( $record, $fields ), false );
		}
	}

	/**
	 * Free the key for the next send, keeping it alive.
	 *
	 * @return void
	 */
	public static function release(): void {
		$record = self::current();

		// Past its expiry and only kept alive by the send that just ended.
		if ( null !== $record && (int) $record['expires_at'] > 0 && time() >= (int) $record['expires_at'] ) {
			self::forget();
			return;
		}

		self::update(
			array(
				'upload_id'   => '',
				'package_id'  => '',
				'job_id'      => '',
				// The sender asks again when the answer that ended the import got lost.
				'last_job_id' => null === $record ? '' : (string) ( $record['job_id'] ?? '' ),
			)
		);
	}

	/**
	 * Kill the key: cancelled, expired, or guessed at too often.
	 *
	 * @return void
	 */
	public static function forget(): void {
		delete_option( self::OPTION );
	}

	/**
	 * Count a bad signature; the tenth cancels the key.
	 *
	 * @return void
	 */
	public static function count_failure(): void {
		$record = self::current();

		if ( null === $record ) {
			return;
		}

		if ( (int) $record['failures'] + 1 >= self::MAX_FAILURES ) {
			self::forget();
			return;
		}

		self::update( array( 'failures' => (int) $record['failures'] + 1 ) );
	}

	/**
	 * Decide whether a request comes from the holder of the live key.
	 *
	 * A request that names the live key but fails to prove it counts toward
	 * the limit; one that names no key, or a dead one, tells an attacker
	 * nothing and costs the real sender nothing.
	 *
	 * @param string               $method  HTTP method.
	 * @param string               $route   REST route.
	 * @param array<string,scalar> $query   The signed query arguments.
	 * @param string               $body    Raw request body.
	 * @param array<string,string> $headers The four signing headers, keyed by Request_Signer::HEADER_*.
	 * @return array<string,mixed>|WP_Error The key record.
	 */
	public static function authenticate( string $method, string $route, array $query, string $body, array $headers ) {
		$record = self::current();
		$dead   = new WP_Error(
			'transtrix_key_dead',
			__( 'This connection key has expired or was cancelled. Create a new one on the site you are sending to.', 'transtrix' ),
			array( 'status' => 401 )
		);

		$key_id = isset( $headers[ Request_Signer::HEADER_KEY ] ) ? (string) $headers[ Request_Signer::HEADER_KEY ] : '';

		if ( null === $record || '' === $key_id || ! hash_equals( (string) $record['id'], $key_id ) ) {
			return $dead;
		}

		$nonce     = isset( $headers[ Request_Signer::HEADER_NONCE ] ) ? (string) $headers[ Request_Signer::HEADER_NONCE ] : '';
		$signature = isset( $headers[ Request_Signer::HEADER_SIGNATURE ] ) ? (string) $headers[ Request_Signer::HEADER_SIGNATURE ] : '';

		$verified = Request_Signer::verify(
			(string) $record['secret'],
			$method,
			$route,
			$query,
			$body,
			isset( $headers[ Request_Signer::HEADER_TIME ] ) ? (string) $headers[ Request_Signer::HEADER_TIME ] : '',
			$nonce,
			$signature
		);

		// A replayed request is a captured one: valid signature, nonce already spent.
		if ( true === $verified && false !== get_transient( 'transtrix_nonce_' . $nonce ) ) {
			$verified = new WP_Error( 'transtrix_signature_invalid', __( 'The other site could not prove it holds the connection key.', 'transtrix' ) );
		}

		if ( is_wp_error( $verified ) ) {
			self::count_failure();

			return new WP_Error( $verified->get_error_code(), $verified->get_error_message(), array( 'status' => 401 ) );
		}

		set_transient( 'transtrix_nonce_' . $nonce, 1, 2 * Request_Signer::WINDOW );

		return $record;
	}
}
