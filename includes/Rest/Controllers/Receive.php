<?php
/**
 * Receive REST controller: the key, and the routes another site delivers through.
 *
 * @package Transtrix
 */

namespace Transtrix\Rest\Controllers;

use Transtrix\Fullsite\Environment_Guard;
use Transtrix\Fullsite\Estimator;
use Transtrix\Plugin;
use Transtrix\Runner\Job_Store;
use Transtrix\Settings;
use Transtrix\Transport\Auto_Import;
use Transtrix\Transport\Connection_Checks;
use Transtrix\Transport\Connection_Key;
use Transtrix\Transport\Inbox;
use Transtrix\Transport\Request_Signer;
use WP_Error;
use WP_REST_Request;

defined( 'ABSPATH' ) || exit;

/**
 * Two audiences on one controller.
 *
 * The key routes are the administrator's, behind the same gate as a whole-site
 * restore. The hello, chunk and cancel routes are the other site's: no cookie
 * and no nonce can exist there, so they are gated by a signature made with the
 * connection key instead. They are the only routes in the plugin that answer
 * without a logged-in user, and all they can do is store a package for review.
 *
 * @since 1.0.0
 */
class Receive extends Controller {

	/**
	 * Query arguments a signature covers. Anything else in the query string
	 * (rest_route, _locale) is ignored by the handlers as well.
	 */
	const SIGNED = array( 'upload_id', 'offset', 'total', 'name' );

	/**
	 * Register routes.
	 *
	 * @return void
	 */
	public function register_routes(): void {
		register_rest_route(
			self::NAMESPACE_V1,
			'/receive',
			array(
				array(
					'methods'             => 'GET',
					'callback'            => array( $this, 'status' ),
					'permission_callback' => array( $this, 'fullsite_permission_check' ),
					'args'                => array(),
				),
			)
		);

		register_rest_route(
			self::NAMESPACE_V1,
			'/receive/key',
			array(
				array(
					'methods'             => 'POST',
					'callback'            => array( $this, 'create_key' ),
					'permission_callback' => array( $this, 'fullsite_permission_check' ),
					'args'                => array(),
				),
				array(
					'methods'             => 'DELETE',
					'callback'            => array( $this, 'cancel_key' ),
					'permission_callback' => array( $this, 'fullsite_permission_check' ),
					'args'                => array(),
				),
			)
		);

		register_rest_route(
			self::NAMESPACE_V1,
			'/receive/hello',
			array(
				array(
					'methods'             => 'POST',
					'callback'            => array( $this, 'hello' ),
					'permission_callback' => array( $this, 'key_permission_check' ),
					'args'                => array(
						'from' => array(
							'type'              => 'string',
							'default'           => '',
							'sanitize_callback' => 'esc_url_raw',
						),
					),
				),
			)
		);

		register_rest_route(
			self::NAMESPACE_V1,
			'/receive/chunk',
			array(
				array(
					'methods'             => 'POST',
					'callback'            => array( $this, 'chunk' ),
					'permission_callback' => array( $this, 'key_permission_check' ),
					'args'                => array(
						'upload_id' => array(
							'type'     => 'string',
							'required' => true,
							'pattern'  => '^[a-f0-9]{32}$',
						),
						'offset'    => array(
							'type'     => 'integer',
							'required' => true,
							'minimum'  => 0,
						),
						'total'     => array(
							'type'     => 'integer',
							'required' => true,
							'minimum'  => 1,
						),
						'name'      => array(
							'type'              => 'string',
							'required'          => true,
							'sanitize_callback' => 'sanitize_file_name',
						),
					),
				),
			)
		);

		register_rest_route(
			self::NAMESPACE_V1,
			'/receive/apply',
			array(
				array(
					'methods'             => 'POST',
					'callback'            => array( $this, 'apply' ),
					'permission_callback' => array( $this, 'key_permission_check' ),
					'args'                => array(),
				),
			)
		);

		register_rest_route(
			self::NAMESPACE_V1,
			'/receive/cancel',
			array(
				array(
					'methods'             => 'POST',
					'callback'            => array( $this, 'cancel' ),
					'permission_callback' => array( $this, 'key_permission_check' ),
					'args'                => array(),
				),
			)
		);
	}

	/**
	 * Let a request through only when it is signed with the live key.
	 *
	 * @param WP_REST_Request $request The request.
	 * @return true|WP_Error
	 */
	public function key_permission_check( WP_REST_Request $request ) {
		// WordPress runs this again for the same request after answering, to build
		// the Allow header. By then the nonce is spent, so the first answer is reused:
		// otherwise every good request counts as a replay and a failure as two.
		static $checked = null;

		if ( null === $checked ) {
			$checked = new \SplObjectStorage();
		}

		if ( isset( $checked[ $request ] ) ) {
			return $checked[ $request ];
		}

		$checked[ $request ] = $this->check_key( $request );

		return $checked[ $request ];
	}

	/**
	 * The key check itself; see key_permission_check().
	 *
	 * @param WP_REST_Request $request The request.
	 * @return true|WP_Error
	 */
	private function check_key( WP_REST_Request $request ) {
		if ( ! Settings::get( 'allow_receive' ) ) {
			return $this->error( 'transtrix_receive_off', __( 'That site is set to refuse content sent from another site. An administrator there can turn it on in Transtrix, under Settings.', 'transtrix' ), 403 );
		}

		$headers = array();

		foreach ( array( Request_Signer::HEADER_KEY, Request_Signer::HEADER_TIME, Request_Signer::HEADER_NONCE, Request_Signer::HEADER_SIGNATURE ) as $name ) {
			$headers[ $name ] = (string) $request->get_header( $name );
		}

		$record = Connection_Key::authenticate(
			$request->get_method(),
			$request->get_route(),
			array_intersect_key( $request->get_query_params(), array_flip( self::SIGNED ) ),
			(string) $request->get_body(),
			$headers
		);

		return is_wp_error( $record ) ? $record : true;
	}

	/**
	 * What the Import screen needs to draw the receiving row.
	 *
	 * @return \WP_REST_Response
	 */
	public function status() {
		$key = Connection_Key::current();

		return rest_ensure_response(
			array(
				'enabled'  => (bool) Settings::get( 'allow_receive' ),
				'auto'     => (bool) Settings::get( 'auto_import' ),
				'key'      => null === $key ? null : $this->public_key( $key ),
				'incoming' => null === $key ? null : Inbox::incoming( (string) $key['upload_id'] ),
				'applying' => null === $key ? null : Auto_Import::progress( (string) ( $key['job_id'] ?? '' ) ),
				'arrived'  => Inbox::latest_arrival(),
			)
		);
	}

	/**
	 * Create a connection key, replacing any that exists.
	 *
	 * @return \WP_REST_Response|WP_Error The key text is returned here and never again.
	 */
	public function create_key() {
		if ( ! Settings::get( 'allow_receive' ) ) {
			return $this->error( 'transtrix_receive_off', __( 'Receiving from another site is turned off. Turn it on in Settings first.', 'transtrix' ), 403 );
		}

		$this->drop_incoming( __( 'A new connection key replaced the one this was arriving with.', 'transtrix' ) );

		/**
		 * The REST address written into a new connection key.
		 *
		 * Defaults to this site's REST base as the administrator reached it,
		 * so a local site opened through a tunnel hands out the tunnel address.
		 *
		 * @since 1.0.0
		 *
		 * @param string $rest_base REST base, trailing slash included.
		 */
		$rest_base = (string) apply_filters( 'transtrix_receive_url', rest_url() );
		$key       = Connection_Key::create( get_current_user_id(), $rest_base, (int) Settings::get( 'key_lifetime_minutes' ) );

		return rest_ensure_response( $this->public_key( $key ) + array( 'text' => $key['text'] ) );
	}

	/**
	 * Cancel the key and drop anything arriving with it.
	 *
	 * @return \WP_REST_Response
	 */
	public function cancel_key() {
		$this->drop_incoming( __( 'The connection key was cancelled on this site.', 'transtrix' ) );
		Connection_Key::forget();

		return rest_ensure_response( array( 'cancelled' => true ) );
	}

	/**
	 * Prove the connection and describe this site to the sender.
	 *
	 * @param WP_REST_Request $request The request.
	 * @return \WP_REST_Response
	 */
	public function hello( WP_REST_Request $request ) {
		$from = Connection_Checks::host( (string) $request['from'] );

		Connection_Key::update( array( 'claimed_by' => $from ) );

		$key     = Connection_Key::current();
		$uploads = wp_upload_dir( null, false );

		return rest_ensure_response(
			array(
				'name'        => wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES ),
				'url'         => home_url(),
				'version'     => TRANSTRIX_VERSION,
				'environment' => Environment_Guard::describe(),
				'free'        => Estimator::free_space( (string) $uploads['basedir'] ),
				'chunk'       => max( Inbox::MIN_CHUNK, min( Inbox::MAX_CHUNK, (int) wp_max_upload_size() - MB_IN_BYTES ) ),
				'expires_at'  => null === $key ? 0 : (int) $key['expires_at'],
				'auto_import' => null !== $key && null !== $this->importer( $key ),
				'modules'     => array_keys( Plugin::instance()->modules()->available() ),
			)
		);
	}

	/**
	 * Take one piece of a package from the other site.
	 *
	 * A key carries one package at a time: the first piece binds the key to its
	 * upload id, and the key is released for the next send once that package is
	 * stored, or imported when this site imports by itself.
	 *
	 * @param WP_REST_Request $request The request.
	 * @return \WP_REST_Response|WP_Error
	 */
	public function chunk( WP_REST_Request $request ) {
		$key       = Connection_Key::current();
		$upload_id = (string) $request['upload_id'];

		if ( null === $key ) {
			return $this->error( 'transtrix_key_dead', __( 'This connection key has expired or was cancelled. Create a new one on the site you are sending to.', 'transtrix' ), 401 );
		}

		// Still bound to a package whose import is not running: the sender went away
		// before asking for it. That package stays here for review; the key moves on.
		if ( '' !== (string) ( $key['package_id'] ?? '' ) && null === Auto_Import::progress( (string) ( $key['job_id'] ?? '' ) ) ) {
			Connection_Key::release();
			$key = (array) Connection_Key::current();
		}

		$busy = $this->error( 'transtrix_key_busy', __( 'This site is still receiving or importing an earlier send with this key. Try again when it has finished.', 'transtrix' ), 409 );

		if ( '' !== (string) ( $key['package_id'] ?? '' ) ) {
			return $busy;
		}

		if ( '' === (string) $key['upload_id'] ) {
			Connection_Key::update(
				array(
					'upload_id'   => $upload_id,
					'last_job_id' => '',
				)
			);
		} elseif ( $upload_id !== (string) $key['upload_id'] ) {
			// A newer send replaces one that stopped part way; its pieces are dropped.
			if ( 0 !== (int) $request['offset'] ) {
				return $busy;
			}

			$this->drop_incoming( __( 'A newer send with the same key replaced this one.', 'transtrix' ) );
			Connection_Key::update( array( 'upload_id' => $upload_id ) );
		}

		// phpcs:disable WordPress.WP.AlternativeFunctions -- an in-memory stream for the request body; no file is touched.
		$piece = fopen( 'php://temp', 'r+b' );
		fwrite( $piece, (string) $request->get_body() );
		rewind( $piece );

		$result = Inbox::take(
			$upload_id,
			(int) $request['offset'],
			(int) $request['total'],
			(string) $request['name'],
			$piece,
			null,
			// Never empty: History and the Import screen find an arrival by this field.
			array( 'received_from' => '' !== (string) $key['claimed_by'] ? (string) $key['claimed_by'] : __( 'another site', 'transtrix' ) )
		);

		fclose( $piece );
		// phpcs:enable

		if ( is_wp_error( $result ) ) {
			return $result;
		}

		if ( isset( $result['package_id'] ) ) {
			// With auto-import the key stays bound to this package until its import ends.
			$result['apply'] = null !== $this->importer( $key );

			if ( $result['apply'] ) {
				Connection_Key::update(
					array(
						'upload_id'  => '',
						'package_id' => (string) $result['package_id'],
					)
				);
			} else {
				Connection_Key::release();
			}
		}

		return rest_ensure_response( $result );
	}

	/**
	 * Start, or carry on, importing the package this key delivered.
	 *
	 * The sending site calls this until it answers `complete` or `held`. The
	 * import runs as the administrator who created the key, never with more
	 * rights than that person has now.
	 *
	 * @return \WP_REST_Response|WP_Error
	 */
	public function apply() {
		$key        = Connection_Key::current();
		$package_id = null === $key ? '' : (string) ( $key['package_id'] ?? '' );

		$last_job = null === $key ? '' : (string) ( $key['last_job_id'] ?? '' );

		// The import has ended and the answer saying so got lost on the way: say it again.
		if ( '' === $package_id && '' !== $last_job && null !== Job_Store::get( $last_job ) ) {
			$result = Auto_Import::step( $last_job, '__return_false' );

			return is_wp_error( $result ) ? $this->from_engine( $result ) : rest_ensure_response( $result );
		}

		if ( '' === $package_id ) {
			return $this->error( 'transtrix_nothing_to_import', __( 'There is nothing waiting to be imported with this key.', 'transtrix' ), 409 );
		}

		$user = $this->importer( $key );

		if ( null === $user ) {
			Connection_Key::release();

			return rest_ensure_response( $this->held( __( 'That site is set to review what arrives before importing it.', 'transtrix' ) ) );
		}

		wp_set_current_user( $user );

		$can_write = array( new Import(), 'can_write' );
		$job_id    = (string) ( $key['job_id'] ?? '' );

		if ( '' === $job_id ) {
			$record = Auto_Import::start( $package_id, $can_write );

			if ( is_wp_error( $record ) ) {
				Connection_Key::release();

				return rest_ensure_response( $this->held( $record->get_error_message() ) );
			}

			Connection_Key::update( array( 'job_id' => (string) $record['id'] ) );

			return rest_ensure_response(
				array(
					'complete' => false,
					'done'     => 0,
					'total'    => (int) ( $record['total'] ?? 0 ),
					'phase'    => (string) ( $record['phase'] ?? '' ),
				)
			);
		}

		$result = Auto_Import::step( $job_id, $can_write );

		if ( is_wp_error( $result ) ) {
			Connection_Key::release();

			return $this->from_engine( $result );
		}

		if ( ! empty( $result['complete'] ) ) {
			Connection_Key::release();
		}

		return rest_ensure_response( $result );
	}

	/**
	 * The sender gave up: drop what arrived, keep the key for another try.
	 *
	 * @return \WP_REST_Response
	 */
	public function cancel() {
		$key = Connection_Key::current();

		$this->drop_incoming( __( 'The other site stopped sending.', 'transtrix' ) );

		// An import already running is stopped if it still can be; past that point it finishes.
		if ( null !== $key && '' !== (string) ( $key['job_id'] ?? '' ) ) {
			Auto_Import::stop( (string) $key['job_id'] );
		}

		Connection_Key::release();

		return rest_ensure_response( array( 'cancelled' => true ) );
	}

	/**
	 * Delete the part file the live key is collecting and fail its History row.
	 *
	 * @param string $reason Why, as History shows it.
	 * @return void
	 */
	private function drop_incoming( string $reason ): void {
		$key = Connection_Key::current();

		if ( null === $key || '' === (string) $key['upload_id'] ) {
			return;
		}

		Inbox::discard( (string) $key['upload_id'] );
		Job_Store::fail_upload( (string) $key['upload_id'], $reason );
	}

	/**
	 * The administrator a key's import runs as, or null when it must wait for review.
	 *
	 * Null when auto-import is off, or when whoever created the key no longer
	 * holds the capability that creating one needs.
	 *
	 * @param array<string,mixed> $key Key record.
	 * @return int|null User id.
	 */
	private function importer( array $key ): ?int {
		$user_id = (int) ( $key['created_by'] ?? 0 );

		if ( ! Settings::get( 'auto_import' ) || $user_id <= 0 || ! user_can( $user_id, 'manage_options' ) ) {
			return null;
		}

		return is_multisite() && ! user_can( $user_id, 'manage_network_options' ) ? null : $user_id;
	}

	/**
	 * The answer for a package that stays waiting for review.
	 *
	 * @param string $reason Why it was not imported.
	 * @return array{complete:bool,held:bool,message:string}
	 */
	private function held( string $reason ): array {
		return array(
			'complete' => true,
			'held'     => true,
			'message'  => $reason,
		);
	}

	/**
	 * A key record without its secret.
	 *
	 * @param array<string,mixed> $key Key record.
	 * @return array<string,mixed>
	 */
	private function public_key( array $key ): array {
		return array(
			'created_at' => (int) $key['created_at'],
			'expires_at' => (int) $key['expires_at'],
			'claimed_by' => (string) $key['claimed_by'],
		);
	}
}
