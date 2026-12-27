<?php
/**
 * POST /import/upload, /import/<id>/dry-run, /run and /rollback.
 *
 * @package Transtrix
 */

namespace Transtrix\Rest\Controllers;

use Transtrix\Modules\Core\Core_Importer;
use Transtrix\Import\Conflict_Resolver;
use Transtrix\Import\Import_Task;
use Transtrix\Import\Restore_Point;
use Transtrix\Package\Package_Reader;
use Transtrix\Package\Package_Store;
use Transtrix\Plugin;
use Transtrix\Runner\Job;
use Transtrix\Runner\Job_Store;
use Transtrix\Runner\Step_Loop;
use Transtrix\Runner\Step_State;
use Transtrix\Transport\Inbox;
use Transtrix\Settings;
use WP_REST_Request;

defined( 'ABSPATH' ) || exit;

/**
 * The import half of the contract.
 *
 * Upload is the highest-risk surface in the plugin, so it does nothing itself:
 * Upload_Validator decides whether the file is acceptable, Package_Store decides
 * where it lives, and Core_Importer does the importing.
 *
 * @since 0.1.0
 */
class Import extends Controller {

	/**
	 * Register routes.
	 *
	 * @since 0.1.0
	 * @since 0.2.0 Adds the import step route.
	 *
	 * @return void
	 */
	public function register_routes(): void {
		register_rest_route(
			self::NAMESPACE_V1,
			'/import/upload',
			array(
				array(
					'methods'             => 'POST',
					'callback'            => array( $this, 'upload' ),
					'permission_callback' => array( $this, 'permission_check' ),
					'args'                => array(),
				),
			)
		);

		register_rest_route(
			self::NAMESPACE_V1,
			'/import/upload-chunk',
			array(
				array(
					'methods'             => 'POST',
					'callback'            => array( $this, 'upload_chunk' ),
					'permission_callback' => array( $this, 'permission_check' ),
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
			'/import/(?P<package_id>[a-f0-9]{32})',
			array(
				array(
					'methods'             => 'DELETE',
					'callback'            => array( $this, 'delete_package' ),
					'permission_callback' => array( $this, 'permission_check' ),
					'args'                => $this->package_id_arg(),
				),
			)
		);

		$package_routes = array(
			'dry-run'  => 'dry_run',
			'run'      => 'run',
			'rollback' => 'rollback',
		);

		foreach ( $package_routes as $segment => $method ) {
			register_rest_route(
				self::NAMESPACE_V1,
				'/import/(?P<package_id>[a-f0-9]{32})/' . $segment,
				array(
					array(
						'methods'             => 'POST',
						'callback'            => array( $this, $method ),
						'permission_callback' => array( $this, 'rollback' === $segment ? 'admin_permission_check' : 'permission_check' ),
						'args'                => 'rollback' === $segment
							? array_merge( $this->package_id_arg(), $this->job_id_arg() )
							: array_merge( $this->package_id_arg(), $this->import_args() ),
					),
				)
			);
		}

		register_rest_route(
			self::NAMESPACE_V1,
			'/import/(?P<package_id>[a-f0-9]{32})/step',
			array(
				array(
					'methods'             => 'POST',
					'callback'            => array( $this, 'step' ),
					'permission_callback' => array( $this, 'permission_check' ),
					'args'                => array_merge(
						$this->package_id_arg(),
						$this->job_id_arg(),
						array(
							'token' => array(
								'description'       => __( 'The token returned by the previous step.', 'transtrix' ),
								'type'              => 'string',
								'default'           => '',
								'sanitize_callback' => 'sanitize_text_field',
							),
						)
					),
				),
			)
		);
	}

	/**
	 * Accept a package file.
	 *
	 * @since 0.1.0
	 * @since 1.0.0 Stores through Transport\Inbox, shared with packages another site sends.
	 *
	 * @param WP_REST_Request $request The request.
	 * @return \WP_REST_Response|\WP_Error
	 */
	public function upload( WP_REST_Request $request ) {
		$files = $request->get_file_params();
		$file  = isset( $files['package'] ) ? (array) $files['package'] : array();

		if ( array() === $file ) {
			return $this->error( 'transtrix_upload_missing', __( 'No package was received. Choose a .zip file and try again.', 'transtrix' ) );
		}

		$tmp = isset( $file['tmp_name'] ) ? (string) $file['tmp_name'] : '';

		if ( '' === $tmp || ! is_uploaded_file( $tmp ) ) {
			return $this->error( 'transtrix_upload_missing', __( 'No package was received. Choose a .zip file and try again.', 'transtrix' ) );
		}

		$stored = Inbox::store( $tmp, (string) ( $file['name'] ?? '' ), '', $this->package_gate() );

		return is_wp_error( $stored ) ? $stored : rest_ensure_response( $stored );
	}

	/**
	 * Accept one piece of a package too large for a single request.
	 *
	 * The browser sends the file in order, each piece under the server's
	 * upload limit. Pieces are appended to a part file; the last one hands the
	 * whole file to the same checks a single upload gets. An offset that does
	 * not match what is on disk is refused, so a retried piece is never
	 * written twice.
	 *
	 * @since 0.1.0
	 * @since 1.0.0 Stores through Transport\Inbox, shared with packages another site sends.
	 *
	 * @param WP_REST_Request $request The request.
	 * @return \WP_REST_Response|\WP_Error
	 */
	public function upload_chunk( WP_REST_Request $request ) {
		$files     = $request->get_file_params();
		$chunk     = isset( $files['chunk']['tmp_name'] ) ? (string) $files['chunk']['tmp_name'] : '';
		$upload_id = (string) $request['upload_id'];
		$offset    = (int) $request['offset'];
		$total     = (int) $request['total'];
		$name      = (string) $request['name'];

		if ( '' === $chunk || ! is_uploaded_file( $chunk ) ) {
			return $this->error( 'transtrix_upload_missing', __( 'Part of the file did not arrive. Try again.', 'transtrix' ) );
		}

		$refused = Inbox::refuse( $offset, $total, $name );

		if ( null !== $refused ) {
			return $refused;
		}

		$owner_key = 'transtrix_upload_' . $upload_id;
		$user_id   = get_current_user_id();
		$owner     = get_transient( $owner_key );

		if ( 0 === $offset ) {
			// With no owner on record, an id that is already stored belongs to
			// someone else's upload or export: only an administrator may take it.
			if ( false === $owner ? Package_Store::exists( $upload_id ) && ! $this->can_access_full_site() : (int) $owner !== $user_id ) {
				return $this->error( 'transtrix_upload_forbidden', __( 'This upload belongs to another user.', 'transtrix' ), 403 );
			}

			set_transient( $owner_key, $user_id, DAY_IN_SECONDS );
		} elseif ( (int) $owner !== $user_id ) {
			return $this->error( 'transtrix_upload_forbidden', __( 'This upload belongs to another user.', 'transtrix' ), 403 );
		}

		$piece  = fopen( $chunk, 'rb' ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fopen -- reading the uploaded piece as a stream.
		$result = Inbox::take( $upload_id, $offset, $total, $name, $piece, $this->package_gate() );

		if ( is_resource( $piece ) ) {
			fclose( $piece ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fclose
		}

		return is_wp_error( $result ) ? $result : rest_ensure_response( $result );
	}

	/**
	 * The check a stored package must pass before it is recorded.
	 *
	 * A whole-site package holds the user table; one uploaded by someone below
	 * the full-site gate is refused, not stored for an administrator to find.
	 *
	 * @since 1.0.0
	 *
	 * @return callable(string): (true|\WP_Error)
	 */
	private function package_gate(): callable {
		return function ( string $path ) {
			return $this->full_site_package_check( $path );
		};
	}

	/**
	 * Delete an uploaded package.
	 *
	 * @since 0.1.0
	 *
	 * @param WP_REST_Request $request The request.
	 * @return \WP_REST_Response|\WP_Error
	 */
	public function delete_package( WP_REST_Request $request ) {
		$package_id = (string) $request['package_id'];
		$owner      = $this->package_owner_check( $package_id );

		if ( is_wp_error( $owner ) ) {
			return $owner;
		}

		if ( in_array( $package_id, Job_Store::package_ids( true ), true ) ) {
			return $this->error( 'transtrix_package_in_use', __( 'This file is being used by an import that is still running.', 'transtrix' ), 409 );
		}

		$path = Package_Store::path( $package_id );

		if ( ! is_wp_error( $path ) && is_readable( $path ) ) {
			$allowed = $this->full_site_package_check( $path );

			if ( is_wp_error( $allowed ) ) {
				return $allowed;
			}
		}

		Package_Store::delete( $package_id );

		return rest_ensure_response( array( 'deleted' => true ) );
	}

	/**
	 * Report what importing the package would do.
	 *
	 * @since 0.1.0
	 * @since 1.0.0 Lists media files this site would refuse.
	 *
	 * @param WP_REST_Request $request The request.
	 * @return \WP_REST_Response|\WP_Error
	 */
	public function dry_run( WP_REST_Request $request ) {
		$context = $this->context( $request );

		if ( is_wp_error( $context ) ) {
			return $context;
		}

		$result = ( new Core_Importer( $context['module'], array( $this, 'can_write' ) ) )->dry_run(
			$context['job'],
			$context['path'],
			$context['strategy'],
			$context['skip_missing']
		);

		if ( is_wp_error( $result ) ) {
			return $this->from_engine( $result, 400 );
		}

		return rest_ensure_response(
			array(
				'package_id' => $context['package_id'],
				'counts'     => $result->counts(),
				'unresolved' => $result->unresolved(),
				'blockers'   => $result->blockers(),
				'skippable'  => $result->skippable(),
				'refused'    => $result->refused(),
			)
		);
	}

	/**
	 * Start importing the package. The browser then drives it with step().
	 *
	 * @since 0.1.0
	 * @since 0.2.0 Starts a stepped import instead of running it in one request.
	 *
	 * @param WP_REST_Request $request The request.
	 * @return \WP_REST_Response|\WP_Error
	 */
	public function run( WP_REST_Request $request ) {
		$context = $this->context( $request );

		if ( is_wp_error( $context ) ) {
			return $context;
		}

		Job_Store::save(
			$context['job'],
			array(
				'type'       => 'import',
				'package_id' => $context['package_id'],
			)
		);

		$task   = new Import_Task( $context['job']->id(), array( $this, 'can_write' ) );
		$cursor = $task->plan(
			array(
				'path'         => $context['path'],
				'module_id'    => $context['job']->module_id(),
				'strategy'     => $context['strategy'],
				'skip_missing' => $context['skip_missing'],
			)
		);

		if ( is_wp_error( $cursor ) ) {
			Job_Store::save(
				$context['job'],
				array(
					'status'      => 'failed',
					'finished_at' => gmdate( 'c' ),
				)
			);

			return $this->from_engine( $cursor, 'transtrix_import_blocked' === $cursor->get_error_code() ? 409 : 400 );
		}

		Step_State::save( $context['job']->id(), $cursor );

		$record = Job_Store::save(
			$context['job'],
			array(
				'task'  => $task->id(),
				'phase' => (string) $cursor['phase'],
				'total' => (int) $cursor['import']['total'],
			)
		);

		return rest_ensure_response( $record );
	}

	/**
	 * Import as much as one request allows, and report progress.
	 *
	 * @since 0.2.0
	 *
	 * @param WP_REST_Request $request The request.
	 * @return \WP_REST_Response|\WP_Error
	 */
	public function step( WP_REST_Request $request ) {
		$package_id = (string) $request['package_id'];
		$owner      = $this->package_owner_check( $package_id );

		if ( is_wp_error( $owner ) ) {
			return $owner;
		}

		$job_id = (string) $request['job_id'];
		$record = Job_Store::get( $job_id );

		if ( null === $record || Import_Task::ID !== ( $record['task'] ?? '' ) || ( $record['package_id'] ?? '' ) !== $package_id || ! $this->owns_job( $record ) ) {
			return $this->error( 'transtrix_job_not_found', __( 'That import was not found.', 'transtrix' ), 404 );
		}

		$result = Step_Loop::advance( $job_id, new Import_Task( $job_id, array( $this, 'can_write' ) ) );

		if ( is_wp_error( $result ) ) {
			return $this->from_engine( $result );
		}

		if ( empty( $result['complete'] ) ) {
			return rest_ensure_response( $result );
		}

		// Only on success: a failed or cancelled import keeps its file for a retry.
		if ( 'complete' === $result['status'] ) {
			Job_Store::release_upload( $package_id );
		}

		// The finished report lives on the job record, not in the step shape.
		return rest_ensure_response( array_merge( $result, (array) Job_Store::get( $job_id ) ) );
	}

	/**
	 * Undo an import.
	 *
	 * @since 0.1.0
	 *
	 * @param WP_REST_Request $request The request.
	 * @return \WP_REST_Response|\WP_Error
	 */
	public function rollback( WP_REST_Request $request ) {
		$job_id = (string) $request['job_id'];
		$job    = Job_Store::get( $job_id );

		if ( null === $job || 'import' !== ( $job['type'] ?? '' ) || ( $job['package_id'] ?? '' ) !== (string) $request['package_id'] ) {
			return $this->error( 'transtrix_job_not_found', __( 'That import was not found.', 'transtrix' ), 404 );
		}

		$restore = Restore_Point::load( $job_id );

		if ( ! $restore instanceof Restore_Point ) {
			return $this->error( 'transtrix_no_restore_point', __( 'This import can no longer be undone. Imports can only be undone for the number of days set in Settings.', 'transtrix' ), 404 );
		}

		$undone = $restore->rollback( Plugin::instance()->modules()->get( (string) ( $job['module_id'] ?? '' ) ) );

		Job_Store::update(
			$job_id,
			array(
				'status'      => 'rolled-back',
				'finished_at' => gmdate( 'c' ),
			)
		);

		return rest_ensure_response(
			array(
				'job_id' => $job_id,
				'undone' => $undone,
			)
		);
	}

	/**
	 * Everything a run or dry run needs, or the reason it cannot proceed.
	 *
	 * @since 0.1.0
	 *
	 * @param WP_REST_Request $request The request.
	 * @return array<string,mixed>|\WP_Error
	 */
	private function context( WP_REST_Request $request ) {
		$package_id = (string) $request['package_id'];
		$owner      = $this->package_owner_check( $package_id );

		if ( is_wp_error( $owner ) ) {
			return $owner;
		}

		$path = Package_Store::path( $package_id );

		if ( is_wp_error( $path ) ) {
			return $this->from_engine( $path, 404 );
		}

		if ( ! is_readable( $path ) ) {
			return $this->error( 'transtrix_package_not_found', __( 'That package is no longer stored on this site. Upload it again to continue.', 'transtrix' ), 404 );
		}

		$allowed = $this->full_site_package_check( $path );

		if ( is_wp_error( $allowed ) ) {
			return $allowed;
		}

		// The package knows which module wrote it; the request is the fallback
		// for packages whose module is not active here.
		$module_id = Package_Reader::module_id( $path );
		$module    = '' === $module_id ? null : Plugin::instance()->modules()->get( $module_id );

		if ( null === $module ) {
			$module_id = (string) $request['module_id'];
			$module    = Plugin::instance()->modules()->get( $module_id );
		}

		if ( null === $module ) {
			return $this->error( 'transtrix_unknown_module', __( 'That module is not available on this site.', 'transtrix' ), 404 );
		}

		return array(
			'package_id'   => $package_id,
			'path'         => $path,
			'module'       => $module,
			'strategy'     => (string) $request['conflict'],
			'skip_missing' => (bool) $request['skip_missing'],
			'job'          => new Job( $module_id ),
		);
	}

	/**
	 * Arguments shared by dry-run and run.
	 *
	 * @since 0.1.0
	 *
	 * @return array<string,array<string,mixed>>
	 */
	private function import_args(): array {
		return array(
			'module_id'    => array(
				'description'       => __( 'Which module\'s reference hints apply.', 'transtrix' ),
				'type'              => 'string',
				'default'           => 'wp-core',
				'sanitize_callback' => 'sanitize_key',
				'validate_callback' => static function ( $value ) {
					return null !== Plugin::instance()->modules()->get( sanitize_key( (string) $value ) );
				},
			),
			'conflict'     => array(
				'description'       => __( 'What to do when content already exists.', 'transtrix' ),
				'type'              => 'string',
				'default'           => Settings::get( 'default_conflict' ),
				'enum'              => Conflict_Resolver::strategies(),
				'sanitize_callback' => 'sanitize_key',
				'validate_callback' => static function ( $value ) {
					return in_array( (string) $value, Conflict_Resolver::strategies(), true );
				},
			),
			'skip_missing' => array(
				'description' => __( 'Leave out content types this site does not register instead of refusing the import.', 'transtrix' ),
				'type'        => 'boolean',
				'default'     => false,
			),
		);
	}

	/**
	 * The job id argument, used by rollback.
	 *
	 * @since 0.1.0
	 *
	 * @return array<string,array<string,mixed>>
	 */
	private function job_id_arg(): array {
		return array(
			'job_id' => array(
				'description'       => __( 'The import job to undo.', 'transtrix' ),
				'type'              => 'string',
				'required'          => true,
				'sanitize_callback' => static function ( $value ) {
					return preg_replace( '/[^A-Za-z0-9_.]/', '', (string) $value );
				},
				'validate_callback' => static function ( $value ) {
					return 1 === preg_match( '/^[A-Za-z0-9_.]{1,64}$/', (string) $value );
				},
			),
		);
	}

	/**
	 * Whether the current user may write one imported object.
	 *
	 * The plugin's capability may be an editor's, so each object is held to
	 * the same check the post editor would make.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string, mixed> $postarr     The post about to be written.
	 * @param int                  $existing_id The post being overwritten, or 0.
	 * @return bool
	 */
	public function can_write( array $postarr, int $existing_id ): bool {
		$type = get_post_type_object( (string) $postarr['post_type'] );

		if ( null === $type ) {
			return false;
		}

		// 'do_not_allow' only hides "Add New" (WP Travel Engine enquiries, customers); who may edit those records may hold them.
		$create = 'do_not_allow' === $type->cap->create_posts ? $type->cap->edit_posts : $type->cap->create_posts;

		if ( $existing_id > 0 ? ! current_user_can( 'edit_post', $existing_id ) : ! current_user_can( $create ) ) {
			return false;
		}

		return ! in_array( $postarr['post_status'], array( 'publish', 'future', 'private' ), true ) || current_user_can( $type->cap->publish_posts );
	}
}
