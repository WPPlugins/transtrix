<?php
/**
 * The site a package is being sent to.
 *
 * @package Transtrix
 */

namespace Transtrix\Transport;

use Transtrix\Fullsite\Environment_Guard;
use Transtrix\Plugin;
use WP_Error;

defined( 'ABSPATH' ) || exit;

/**
 * The only class that talks to another site.
 *
 * Every request is signed with the connection key and addressed to the REST
 * base written inside it. Failures come back as sentences a site owner can
 * act on, each marked `retry` when trying the same request again can help:
 * that mark is what lets a send carry on after a dropped connection.
 *
 * The connection (the decoded key, an optional HTTP login, what the other site
 * said about itself) is kept in a transient for the key's remaining life. A
 * browser is handed the transient's id and never the secret.
 *
 * @since 1.0.0
 */
class Remote_Site {

	const TRANSIENT = 'transtrix_connection_';
	const ROUTE     = '/transtrix/v1/receive/';

	/**
	 * The stored connection.
	 *
	 * @var array<string,mixed>
	 */
	private $connection;

	/**
	 * Constructor.
	 *
	 * @param array<string,mixed> $connection url, id, secret, and optionally username, password, host, chunk.
	 */
	public function __construct( array $connection ) {
		$this->connection = $connection;
	}

	/**
	 * Connect with a pasted key and report what stands in the way of sending.
	 *
	 * @param string $key_text What the user pasted.
	 * @param string $username HTTP login in front of the other site, if it has one.
	 * @param string $password Its password.
	 * @param string $kind     `module` or `full-site`.
	 * @param int    $bytes    Package size, 0 while unknown.
	 * @param string $module   Module being sent, when it is a module package.
	 * @return array<string,mixed>|WP_Error connection_id, remote, findings, blocked.
	 */
	public static function connect( string $key_text, string $username = '', string $password = '', string $kind = 'module', int $bytes = 0, string $module = '' ) {
		$key = Connection_Key::decode( $key_text );

		if ( is_wp_error( $key ) ) {
			return $key;
		}

		$host = Connection_Checks::host( $key['url'] );

		if ( 'https' !== wp_parse_url( $key['url'], PHP_URL_SCHEME ) && ! Connection_Checks::is_local( $host ) ) {
			return new WP_Error( 'transtrix_remote_insecure', __( 'The other site does not use HTTPS, so what you send could be read on the way. Turn on HTTPS there, create a new key, and connect again.', 'transtrix' ) );
		}

		$connection = $key + array(
			'username' => $username,
			'password' => $password,
			'host'     => $host,
		);
		$site       = new self( $connection );
		$hello      = $site->hello();

		if ( is_wp_error( $hello ) ) {
			return $hello;
		}

		$connection['chunk'] = (int) ( $hello['chunk'] ?? 0 );
		$connection['hello'] = $hello;
		$connection_id       = bin2hex( random_bytes( 16 ) );

		// Not the key's own lifetime: a send under way outlives its key, and the other site decides that. The secret is kept here for a day at most.
		set_transient( self::TRANSIENT . $connection_id, $connection, DAY_IN_SECONDS );

		$findings = Connection_Checks::findings( self::local(), $hello, $kind, $bytes, $module, self::module_label( $module ) );

		return array(
			'connection_id' => $connection_id,
			'remote'        => array(
				'host'       => $host,
				'name'       => (string) ( $hello['name'] ?? '' ),
				'url'        => (string) ( $hello['url'] ?? '' ),
				'wp'         => (string) ( $hello['environment']['wp'] ?? '' ),
				'php'        => (string) ( $hello['environment']['php'] ?? '' ),
				'expires_at' => (int) ( $hello['expires_at'] ?? 0 ),
				// Whether that site imports what arrives by itself, or holds it for review.
				'auto'       => ! empty( $hello['auto_import'] ),
			),
			'findings'      => $findings,
			'blocked'       => Connection_Checks::blocked( $findings ),
		);
	}

	/**
	 * Reopen a stored connection.
	 *
	 * @param string $connection_id Id returned by connect().
	 * @return self|WP_Error
	 */
	public static function load( string $connection_id ) {
		$connection = preg_match( '/^[a-f0-9]{32}$/', $connection_id ) ? get_transient( self::TRANSIENT . $connection_id ) : false;

		if ( ! is_array( $connection ) ) {
			return new WP_Error( 'transtrix_connection_gone', __( 'The connection to the other site has expired. Create a new key there and connect again.', 'transtrix' ) );
		}

		return new self( $connection );
	}

	/**
	 * Drop a stored connection, with the secret it holds.
	 *
	 * @param string $connection_id Connection id.
	 * @return void
	 */
	public static function forget( string $connection_id ): void {
		delete_transient( self::TRANSIENT . $connection_id );
	}

	/**
	 * This site, as the checks compare it.
	 *
	 * @return array<string,mixed>
	 */
	public static function local(): array {
		return array( 'version' => TRANSTRIX_VERSION ) + Environment_Guard::describe();
	}

	/**
	 * The other site's host name.
	 *
	 * @return string
	 */
	public function host(): string {
		return (string) ( $this->connection['host'] ?? '' );
	}

	/**
	 * The largest piece the other site said it takes.
	 *
	 * @return int
	 */
	public function chunk(): int {
		return (int) ( $this->connection['chunk'] ?? 0 );
	}

	/**
	 * What the other site said about itself when the connection was made.
	 *
	 * @return array<string,mixed>
	 */
	public function described(): array {
		return isset( $this->connection['hello'] ) && is_array( $this->connection['hello'] ) ? $this->connection['hello'] : array();
	}

	/**
	 * Prove the key and learn about the other site.
	 *
	 * @return array<string,mixed>|WP_Error
	 */
	public function hello() {
		return $this->request( 'hello', array(), (string) wp_json_encode( array( 'from' => home_url() ) ), 'application/json', 20 );
	}

	/**
	 * Send one piece of a package.
	 *
	 * @param string $upload_id Upload id.
	 * @param int    $offset    Where this piece starts.
	 * @param int    $total     Size of the whole package.
	 * @param string $name      File name.
	 * @param string $bytes     The piece.
	 * @return array<string,mixed>|WP_Error `received`, or the stored package once whole.
	 */
	public function send_chunk( string $upload_id, int $offset, int $total, string $name, string $bytes ) {
		return $this->request(
			'chunk',
			array(
				'upload_id' => $upload_id,
				'offset'    => $offset,
				'total'     => $total,
				'name'      => $name,
			),
			$bytes,
			'application/octet-stream',
			60
		);
	}

	/**
	 * Ask the other site to start, or carry on, importing what it was sent.
	 *
	 * @return array<string,mixed>|WP_Error Progress, `complete`, or `held` with the reason.
	 */
	public function apply() {
		// One step there may run a whole budget; the answer must outlast it.
		return $this->request( 'apply', array(), '', 'application/json', 120 );
	}

	/**
	 * A module's name on this site, for a message about the other one.
	 *
	 * @param string $module_id Module id.
	 * @return string
	 */
	public static function module_label( string $module_id ): string {
		$module = '' === $module_id ? null : Plugin::instance()->modules()->get( $module_id );

		return null === $module ? $module_id : $module->label();
	}

	/**
	 * Tell the other site to drop what it has of a send that will not finish.
	 *
	 * @return void
	 */
	public function cancel(): void {
		$this->request( 'cancel', array(), '', 'application/json', 10 );
	}

	/**
	 * One signed request.
	 *
	 * @param string               $name         Route under /receive/.
	 * @param array<string,scalar> $query        Query arguments, all signed.
	 * @param string               $body         Raw body.
	 * @param string               $content_type Content type.
	 * @param int                  $timeout      Seconds.
	 * @return array<string,mixed>|WP_Error
	 */
	private function request( string $name, array $query, string $body, string $content_type, int $timeout ) {
		$route   = self::ROUTE . $name;
		$headers = Request_Signer::headers( (string) $this->connection['id'], (string) $this->connection['secret'], 'POST', $route, $query, $body );

		$headers['Content-Type'] = $content_type;

		if ( '' !== (string) ( $this->connection['username'] ?? '' ) ) {
			// phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_encode -- HTTP basic auth is defined as base64.
			$headers['Authorization'] = 'Basic ' . base64_encode( $this->connection['username'] . ':' . ( $this->connection['password'] ?? '' ) );
		}

		$url      = add_query_arg( array_map( 'rawurlencode', array_map( 'strval', $query ) ), (string) $this->connection['url'] . ltrim( $route, '/' ) );
		$response = wp_remote_post(
			$url,
			array(
				'timeout'     => $timeout,
				// A redirect drops the body and the signature no longer matches its route.
				'redirection' => 0,
				// A local address may be sent to over plain http already, and its
				// certificate comes from a local authority WordPress's bundle does not know.
				'sslverify'   => ! Connection_Checks::is_local( $this->host() ),
				'headers'     => $headers,
				'body'        => $body,
			)
		);

		if ( is_wp_error( $response ) ) {
			return $this->unreachable( $response->get_error_message() );
		}

		$status = (int) wp_remote_retrieve_response_code( $response );
		$data   = json_decode( (string) wp_remote_retrieve_body( $response ), true );

		if ( 401 === $status && false !== stripos( (string) wp_remote_retrieve_header( $response, 'www-authenticate' ), 'basic' ) ) {
			return self::error(
				'transtrix_remote_basic_auth',
				'' === (string) ( $this->connection['username'] ?? '' )
					/* translators: %s: host name of the other site. */
					? sprintf( __( '%s asks for a username and password before it loads. Some hosts put a second login in front of a site that isn’t public yet. Enter it to continue.', 'transtrix' ), $this->host() )
					/* translators: %s: host name of the other site. */
					: sprintf( __( '%s did not accept that username and password. Check them and try again.', 'transtrix' ), $this->host() ),
				false,
				array( 'fix' => 'basic_auth' )
			);
		}

		if ( $status >= 300 && $status < 400 ) {
			/* translators: %s: host name of the other site. */
			return self::error( 'transtrix_remote_redirect', sprintf( __( '%s sent this somewhere else instead of answering. Open that site at its final address, create a new key there, and connect again.', 'transtrix' ), $this->host() ), false );
		}

		if ( ! is_array( $data ) ) {
			return self::error(
				'transtrix_remote_not_wordpress',
				/* translators: %s: host name of the other site. */
				sprintf( __( 'Something in front of %s answered instead of WordPress: usually a security plugin, a firewall or a maintenance page. Allow this site there, or pause it, then try again.', 'transtrix' ), $this->host() ),
				$status >= 500 || 429 === $status
			);
		}

		if ( $status >= 400 ) {
			if ( 'rest_no_route' === ( $data['code'] ?? '' ) ) {
				/* translators: %s: host name of the other site. */
				return self::error( 'transtrix_remote_no_plugin', sprintf( __( 'Transtrix on %s is missing, inactive or too old to receive. Install or update it there, then connect again.', 'transtrix' ), $this->host() ), false );
			}

			return self::error(
				(string) ( $data['code'] ?? 'transtrix_remote_refused' ),
				(string) ( $data['message'] ?? __( 'The other site refused this.', 'transtrix' ) ),
				$status >= 500,
				array( 'status' => $status ) + ( isset( $data['data'] ) && is_array( $data['data'] ) ? $data['data'] : array() )
			);
		}

		return $data;
	}

	/**
	 * Turn a transport failure into something a site owner can act on.
	 *
	 * @param string $detail What the HTTP layer reported.
	 * @return WP_Error
	 */
	private function unreachable( string $detail ): WP_Error {
		$code = preg_match( '/cURL error (\d+)/', $detail, $match ) ? (int) $match[1] : 0;

		if ( 28 === $code ) {
			/* translators: %s: host name of the other site. */
			return self::error( 'transtrix_remote_timeout', sprintf( __( '%s took too long to answer.', 'transtrix' ), $this->host() ), true );
		}

		if ( in_array( $code, array( 35, 51, 53, 58, 59, 60, 77 ), true ) ) {
			/* translators: %s: host name of the other site. */
			return self::error( 'transtrix_remote_certificate', sprintf( __( 'The security certificate of %s could not be trusted. Ask its host to fix the certificate, then connect again.', 'transtrix' ), $this->host() ), false );
		}

		if ( Connection_Checks::is_local( $this->host() ) && in_array( $code, array( 6, 7 ), true ) ) {
			/* translators: %s: host name of the other site. */
			return self::error( 'transtrix_remote_unreachable', sprintf( __( 'This site cannot reach %s. That address only works on the computer it runs on. Open it through a tunnel such as ngrok and create the key from that address, or build a package file instead.', 'transtrix' ), $this->host() ), true );
		}

		/* translators: %s: host name of the other site. */
		return self::error( 'transtrix_remote_unreachable', sprintf( __( 'This site cannot reach %s. Check that it is online, then try again.', 'transtrix' ), $this->host() ), true );
	}

	/**
	 * An error that says whether trying again can help.
	 *
	 * @param string              $code    Machine-readable code.
	 * @param string              $message What the user is told.
	 * @param bool                $retry   Whether the same request may succeed later.
	 * @param array<string,mixed> $data    More error data.
	 * @return WP_Error
	 */
	private static function error( string $code, string $message, bool $retry, array $data = array() ): WP_Error {
		return new WP_Error( $code, $message, array( 'retry' => $retry ) + $data );
	}
}
