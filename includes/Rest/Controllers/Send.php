<?php
/**
 * Send REST controller: connect to another site and send it a package.
 *
 * @package Transtrix
 */

namespace Transtrix\Rest\Controllers;

use Transtrix\Package\Package_Store;
use Transtrix\Runner\Job;
use Transtrix\Runner\Job_Store;
use Transtrix\Runner\Step_State;
use Transtrix\Transport\Remote_Site;
use Transtrix\Transport\Send_Task;
use WP_REST_Request;

defined( 'ABSPATH' ) || exit;

/**
 * Both routes are an administrator's, like the whole-site routes: sending
 * moves content off this site, whatever the package holds.
 *
 * The job this starts is stepped through the existing /jobs/<id>/step route.
 *
 * @since 1.0.0
 */
class Send extends Controller {

	/**
	 * Register routes.
	 *
	 * @return void
	 */
	public function register_routes(): void {
		register_rest_route(
			self::NAMESPACE_V1,
			'/send/connect',
			array(
				array(
					'methods'             => 'POST',
					'callback'            => array( $this, 'connect' ),
					'permission_callback' => array( $this, 'fullsite_permission_check' ),
					'args'                => array(
						'key'      => array(
							'description'       => __( 'The connection key from the other site.', 'transtrix' ),
							'type'              => 'string',
							'required'          => true,
							'sanitize_callback' => 'sanitize_text_field',
						),
						'username' => array(
							'description' => __( 'HTTP login in front of the other site, if it has one.', 'transtrix' ),
							'type'        => 'string',
							'default'     => '',
						),
						'password' => array(
							'type'    => 'string',
							'default' => '',
						),
						'kind'     => array(
							'type'    => 'string',
							'enum'    => array( 'module', 'full-site' ),
							'default' => 'module',
						),
						'module'   => array(
							'description'       => __( 'Module being sent, when it is not an entire site.', 'transtrix' ),
							'type'              => 'string',
							'default'           => '',
							'sanitize_callback' => 'sanitize_key',
						),
						'bytes'    => array(
							'description'       => __( 'Size of what will be sent, when it is already known.', 'transtrix' ),
							'type'              => 'integer',
							'default'           => 0,
							'sanitize_callback' => 'absint',
						),
					),
				),
			)
		);

		register_rest_route(
			self::NAMESPACE_V1,
			'/send',
			array(
				array(
					'methods'             => 'POST',
					'callback'            => array( $this, 'start' ),
					'permission_callback' => array( $this, 'fullsite_permission_check' ),
					'args'                => array(
						'package_id'    => array(
							'type'     => 'string',
							'required' => true,
							'pattern'  => '^[a-f0-9]{32}$',
						),
						'connection_id' => array(
							'type'     => 'string',
							'required' => true,
							'pattern'  => '^[a-f0-9]{32}$',
						),
					),
				),
			)
		);
	}

	/**
	 * Connect with a pasted key and report what stands in the way.
	 *
	 * @param WP_REST_Request $request The request.
	 * @return \WP_REST_Response|\WP_Error
	 */
	public function connect( WP_REST_Request $request ) {
		$connected = Remote_Site::connect(
			(string) $request['key'],
			(string) $request['username'],
			(string) $request['password'],
			(string) $request['kind'],
			(int) $request['bytes'],
			(string) $request['module']
		);

		if ( is_wp_error( $connected ) ) {
			// The engine's error data (which fix applies) is what the screen switches on.
			$connected->add_data( array( 'status' => 400 ) + (array) $connected->get_error_data() );

			return $connected;
		}

		return rest_ensure_response( $connected );
	}

	/**
	 * Start sending a stored package.
	 *
	 * @param WP_REST_Request $request The request.
	 * @return \WP_REST_Response|\WP_Error
	 */
	public function start( WP_REST_Request $request ) {
		$package_id = (string) $request['package_id'];
		$path       = Package_Store::path( $package_id );

		if ( is_wp_error( $path ) || ! is_readable( $path ) ) {
			return $this->error( 'transtrix_package_missing', __( 'The package to send could not be found. Build it again.', 'transtrix' ), 404 );
		}

		$source = $this->source( $package_id );
		$job    = new Job( (string) ( $source['module_id'] ?? '' ), array() );
		$task   = new Send_Task( $job->id() );
		$cursor = $task->plan(
			array(
				'package_id'    => $package_id,
				'connection_id' => (string) $request['connection_id'],
				'name'          => null === $source ? '' : Package_Store::display_name( $source ),
			)
		);

		if ( is_wp_error( $cursor ) ) {
			return $this->from_engine( $cursor );
		}

		Step_State::save( $job->id(), $cursor );

		$record = Job_Store::save(
			$job,
			array(
				'type'       => 'export',
				'kind'       => (string) $cursor['kind'],
				'task'       => $task->id(),
				'status'     => 'running',
				'phase'      => (string) $cursor['phase'],
				'package_id' => $package_id,
				'size'       => (int) $cursor['total'],
				'total'      => (int) $cursor['total'],
				'sent_to'    => (string) $cursor['host'],
			)
		);

		return rest_ensure_response( $record );
	}

	/**
	 * The job that built a package, for its module and display name.
	 *
	 * @param string $package_id Package id.
	 * @return array<string,mixed>|null
	 */
	private function source( string $package_id ): ?array {
		foreach ( Job_Store::recent( Job_Store::LIMIT ) as $record ) {
			if ( (string) ( $record['package_id'] ?? '' ) === $package_id && Send_Task::ID !== ( $record['task'] ?? '' ) ) {
				return $record;
			}
		}

		return null;
	}
}
