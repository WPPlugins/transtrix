<?php
/**
 * The wp transtrix command.
 *
 * @package Transtrix
 */

namespace Transtrix\Cli;

use Transtrix\Modules\Core\Core_Exporter;
use Transtrix\Modules\Core\Core_Importer;
use Transtrix\Import\Conflict_Resolver;
use Transtrix\Import\Restore_Point;
use Transtrix\Plugin;
use Transtrix\Runner\Job;
use Transtrix\Runner\Job_Store;
use Transtrix\Runner\Step_Loop;
use Transtrix\Runner\Step_State;
use Transtrix\Contracts\Steppable;
use Transtrix\Fullsite\Environment_Guard;
use Transtrix\Fullsite\Full_Site_Exporter;
use Transtrix\Fullsite\Full_Site_Restorer;
use Transtrix\Fullsite\Layers;
use Transtrix\Package\Package_Reader;
use Transtrix\Package\Package_Store;
use Transtrix\Runner\Object_Query;
use Transtrix\Settings;
use Transtrix\Transport\Connection_Key;
use Transtrix\Transport\Inbox;
use Transtrix\Transport\Remote_Site;
use Transtrix\Transport\Send_Task;
use WP_CLI;

defined( 'ABSPATH' ) || exit;

/**
 * Move content between sites from the command line.
 *
 * A peer of the REST API that arrives in Phase 3, not a shortcut around it:
 * both call the same engine, so anything reachable from one is reachable from
 * the other (invariant A10).
 *
 * @since 0.1.0
 */
class Cli_Command {

	/**
	 * Export a module's content to a package.
	 *
	 * ## OPTIONS
	 *
	 * [--module=<id>]
	 * : Module to export. Default wp-core.
	 *
	 * [--post_type=<type>]
	 * : Restrict to one post type.
	 *
	 * [--limit=<number>]
	 * : Maximum number of posts. Default: no limit.
	 *
	 * The package is saved in the protected package folder in uploads, where
	 * the admin screen lists it too. The command prints its path.
	 *
	 * ## EXAMPLES
	 *
	 *     wp transtrix export --module=wp-core --post_type=post --limit=20
	 *
	 * @since 0.1.0
	 * @since 0.2.0 --limit defaults to no limit.
	 *
	 * @param array<int,string>    $args       Positional arguments.
	 * @param array<string,string> $assoc_args Flags.
	 * @return void
	 */
	public function export( $args, $assoc_args ): void {
		$module     = $this->module( isset( $assoc_args['module'] ) ? $assoc_args['module'] : 'wp-core' );
		$package_id = Package_Store::new_id();
		$path       = Package_Store::path( $package_id );

		if ( is_wp_error( $path ) ) {
			WP_CLI::error( $path->get_error_message() );
		}

		$post_types    = isset( $assoc_args['post_type'] ) ? array( (string) $assoc_args['post_type'] ) : $module->post_types();
		$payload_types = isset( $assoc_args['post_type'] ) ? array_intersect( $post_types, array_keys( $module->payload_types() ) ) : array_keys( $module->payload_types() );
		$post_types    = array_values( array_diff( $post_types, $payload_types ) );

		$post_ids = Object_Query::ids(
			$post_types,
			isset( $assoc_args['limit'] ) ? (int) $assoc_args['limit'] : 0
		);

		$job = new Job( $module->id(), $post_ids );
		$job->set_state( 'payload_types', array_values( $payload_types ) );

		Job_Store::save( $job, array( 'type' => 'export' ) );

		$report = ( new Core_Exporter( $module ) )->export( $job, $path );

		if ( is_wp_error( $report ) ) {
			Job_Store::save(
				$job,
				array(
					'status'      => 'failed',
					'finished_at' => gmdate( 'c' ),
				)
			);

			WP_CLI::error( $report->get_error_message() );
		}

		Job_Store::save(
			$job,
			array(
				'status'       => 'complete',
				'counts'       => $report->counts(),
				'failures'     => $report->failures(),
				'package_id'   => $package_id,
				'package_name' => sanitize_file_name( $module->id() . '-' . gmdate( 'Y-m-d-His' ) . '.zip' ),
				'size'         => file_exists( $path ) ? (int) filesize( $path ) : 0,
				'finished_at'  => gmdate( 'c' ),
			)
		);

		$this->report_notices( $report->failures() );

		WP_CLI::success(
			sprintf( 'Exported %d objects to %s.', $report->count( 'created' ), $path )
		);
	}

	/**
	 * Import a package.
	 *
	 * ## OPTIONS
	 *
	 * <path>
	 * : The package file.
	 *
	 * [--module=<id>]
	 * : Module whose reference hints apply. Default wp-core.
	 *
	 * [--conflict=<strategy>]
	 * : skip, update or create-new. Default skip.
	 *
	 * [--skip-missing]
	 * : Leave out content types this site does not register instead of refusing the import.
	 *
	 * [--dry-run]
	 * : Report what would happen and write nothing.
	 *
	 * An import writes as a user: run it with --user=<administrator>.
	 *
	 * ## EXAMPLES
	 *
	 *     wp transtrix import /tmp/a.zip --dry-run
	 *     wp transtrix import /tmp/a.zip --conflict=create-new --user=admin
	 *
	 * @since 0.1.0
	 *
	 * @param array<int,string>    $args       Positional arguments.
	 * @param array<string,string> $assoc_args Flags.
	 * @return void
	 */
	public function import( $args, $assoc_args ): void {
		$path = isset( $args[0] ) ? (string) $args[0] : '';

		if ( ! is_readable( $path ) ) {
			WP_CLI::error( 'The package could not be read.' );
		}

		$packaged = Package_Reader::module_id( $path );
		$module   = $this->module( isset( $assoc_args['module'] ) ? $assoc_args['module'] : ( '' === $packaged ? 'wp-core' : $packaged ) );
		$strategy = isset( $assoc_args['conflict'] ) ? (string) $assoc_args['conflict'] : Conflict_Resolver::SKIP;
		$importer = new Core_Importer( $module );
		$job      = new Job( $module->id() );

		// As nobody, WordPress strips markup it would let an administrator keep
		// and the posts arrive with no author. Refuse rather than import that.
		if ( ! isset( $assoc_args['dry-run'] ) && 0 === get_current_user_id() ) {
			WP_CLI::error( 'Run the import as an administrator: add --user=<login>.' );
		}

		if ( isset( $assoc_args['dry-run'] ) ) {
			$result = $importer->dry_run( $job, $path, $strategy, isset( $assoc_args['skip-missing'] ) );

			if ( is_wp_error( $result ) ) {
				WP_CLI::error( $result->get_error_message() );
			}

			foreach ( $result->counts() as $action => $count ) {
				WP_CLI::log( sprintf( '%s: %d', $action, $count ) );
			}

			foreach ( $result->unresolved() as $item => $ids ) {
				WP_CLI::warning( sprintf( '%s references ids this package cannot resolve: %s', $item, implode( ', ', $ids ) ) );
			}

			if ( array() !== $result->blockers() ) {
				WP_CLI::error( implode( ' ', $result->blockers() ) );
			}

			WP_CLI::success( 'Dry run complete. Nothing was written.' );
			return;
		}

		Job_Store::save( $job, array( 'type' => 'import' ) );

		$report = $importer->import( $job, $path, $strategy, isset( $assoc_args['skip-missing'] ) );

		if ( is_wp_error( $report ) ) {
			Job_Store::save(
				$job,
				array(
					'status'      => 'failed',
					'finished_at' => gmdate( 'c' ),
				)
			);

			WP_CLI::error( $report->get_error_message() );
		}

		Job_Store::save(
			$job,
			array(
				'status'      => 'complete',
				'counts'      => $report->counts(),
				'failures'    => $report->failures(),
				'warnings'    => $report->warnings(),
				'finished_at' => gmdate( 'c' ),
			)
		);

		$this->report_notices( $report->failures() );
		$this->report_notices( $report->warnings() );

		WP_CLI::success(
			sprintf(
				'Created %d, updated %d, skipped %d, failed %d, warnings %d. Roll back with: wp transtrix rollback %s',
				$report->count( 'created' ),
				$report->count( 'updated' ),
				$report->count( 'skipped' ),
				$report->count( 'failed' ),
				$report->count( 'warned' ),
				$job->id()
			)
		);
	}

	/**
	 * Roll an import back.
	 *
	 * ## OPTIONS
	 *
	 * <job-id>
	 * : The job id printed by the import.
	 *
	 * @since 0.1.0
	 * @since 0.3.0 Also reports the orders, customers and codes it deleted.
	 *
	 * @param array<int,string>    $args       Positional arguments.
	 * @param array<string,string> $assoc_args Flags.
	 * @return void
	 */
	public function rollback( $args, $assoc_args ): void { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter -- WP-CLI always passes both.
		$restore = Restore_Point::load( isset( $args[0] ) ? (string) $args[0] : '' );

		if ( ! $restore instanceof Restore_Point ) {
			WP_CLI::error( 'No restore point is stored for that job.' );
		}

		$record = Job_Store::get( isset( $args[0] ) ? (string) $args[0] : '' );
		$undone = $restore->rollback( \Transtrix\Plugin::instance()->modules()->get( (string) ( $record['module_id'] ?? '' ) ) );

		Job_Store::update(
			isset( $args[0] ) ? (string) $args[0] : '',
			array(
				'status'      => 'rolled-back',
				'finished_at' => gmdate( 'c' ),
			)
		);

		WP_CLI::success(
			sprintf(
				'Deleted %d posts, %d terms and %d other objects (orders, customers, codes), restored %d posts.',
				$undone['posts_deleted'],
				$undone['terms_deleted'],
				$undone['objects_deleted'],
				$undone['posts_restored']
			)
		);
	}

	/**
	 * Build a whole-site archive.
	 *
	 * Drives exactly the same stepper the admin screen drives, in a loop. That
	 * is the check that the stepping belongs to the engine rather than the UI:
	 * if this command needed its own copy of the logic, the split would be in
	 * the wrong place.
	 *
	 * ## OPTIONS
	 *
	 * [--layers=<list>]
	 * : Comma-separated: database, uploads, themes, plugins. Defaults to all.
	 *
	 * The archive is saved in the protected package folder in uploads, where
	 * the admin screen lists it too. The command prints its path.
	 *
	 * @since 0.1.0
	 *
	 * @subcommand full-export
	 *
	 * @param array<int,string>    $args       Positional arguments.
	 * @param array<string,string> $assoc_args Flags.
	 * @return void
	 */
	public function full_export( $args, $assoc_args ): void { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter -- WP-CLI always passes both.
		$job      = new Job( 'full-site', array() );
		$exporter = new Full_Site_Exporter( $job->id() );

		$cursor = $exporter->plan(
			array(
				'layers' => $this->layer_list( $assoc_args ),
			)
		);

		if ( is_wp_error( $cursor ) ) {
			WP_CLI::error( $cursor->get_error_message() );
		}

		Step_State::save( $job->id(), $cursor );

		Job_Store::save(
			$job,
			array(
				'type'       => 'export',
				'kind'       => 'full-site',
				'task'       => $exporter->id(),
				'phase'      => (string) $cursor['phase'],
				'package_id' => (string) $cursor['package_id'],
				'total'      => (int) $cursor['total'],
			)
		);

		$record = $this->drive( $job->id(), $exporter, 'Archiving' );

		$path = Package_Store::path( (string) $record['package_id'] );

		if ( is_wp_error( $path ) ) {
			WP_CLI::error( $path->get_error_message() );
		}

		WP_CLI::success( sprintf( 'Wrote %s (%s).', $path, size_format( (int) filesize( $path ) ) ) );
	}

	/**
	 * Restore a whole-site archive.
	 *
	 * ## OPTIONS
	 *
	 * <path>
	 * : The archive to restore.
	 *
	 * [--layers=<list>]
	 * : Comma-separated: database, uploads, themes, plugins. Defaults to all.
	 *
	 * [--dry-run]
	 * : Report what this site says about the archive and change nothing.
	 *
	 * @since 0.1.0
	 *
	 * @subcommand full-restore
	 *
	 * @param array<int,string>    $args       Positional arguments.
	 * @param array<string,string> $assoc_args Flags.
	 * @return void
	 */
	public function full_restore( $args, $assoc_args ): void {
		$path = isset( $args[0] ) ? (string) $args[0] : '';

		if ( ! is_readable( $path ) ) {
			WP_CLI::error( 'That archive cannot be read.' );
		}

		$manifest = Package_Reader::peek( $path );

		if ( is_wp_error( $manifest ) ) {
			WP_CLI::error( $manifest->get_error_message() );
		}

		if ( 'full-site' !== $manifest['kind'] ) {
			WP_CLI::error( 'That package is not a whole-site archive. Use "wp transtrix import" instead.' );
		}

		$findings = Environment_Guard::check( $manifest, (int) ( isset( $manifest['totals']['bytes'] ) ? $manifest['totals']['bytes'] : 0 ) );

		foreach ( $findings as $finding ) {
			if ( 'blocker' === $finding['level'] ) {
				WP_CLI::warning( $finding['message'] );
			} else {
				WP_CLI::log( '  ' . $finding['message'] );
			}
		}

		if ( Environment_Guard::blocked( $findings ) ) {
			WP_CLI::error( 'This archive cannot be restored here. Nothing was changed.' );
		}

		if ( isset( $assoc_args['dry-run'] ) ) {
			WP_CLI::success( 'Dry run only. Nothing was changed.' );

			return;
		}

		$package_id = Package_Store::new_id();
		$target     = Package_Store::path( $package_id );

		if ( is_wp_error( $target ) || ! copy( $path, $target ) ) {
			WP_CLI::error( 'The archive could not be staged for restore.' );
		}

		$job      = new Job( 'full-site', array() );
		$restorer = new Full_Site_Restorer( $job->id() );

		$cursor = $restorer->plan(
			array(
				'package_id' => $package_id,
				'layers'     => $this->layer_list( $assoc_args ),
				'rewrite_to' => home_url(),
			)
		);

		if ( is_wp_error( $cursor ) ) {
			Package_Store::delete( $package_id );

			WP_CLI::error( $cursor->get_error_message() );
		}

		Step_State::save( $job->id(), $cursor );

		Job_Store::save(
			$job,
			array(
				'type'       => 'import',
				'kind'       => 'full-site',
				'task'       => $restorer->id(),
				'phase'      => (string) $cursor['phase'],
				'package_id' => $package_id,
				'total'      => (int) $cursor['total'],
			)
		);

		$record = $this->drive( $job->id(), $restorer, 'Restoring' );

		Package_Store::delete( $package_id );

		$this->report_notices( isset( $record['failures'] ) ? (array) $record['failures'] : array() );

		WP_CLI::success( 'Restored. Check the site before deleting the -transtrix-old directories left beside the originals.' );
	}

	/**
	 * Send a package straight to another site.
	 *
	 * Create a key on the other site first (`wp transtrix receive-key` there,
	 * or Import > Receive from another site). That site then either imports what
	 * arrives by itself or holds it for review, as its settings say. An entire
	 * site it imports by itself replaces everything there.
	 *
	 * ## OPTIONS
	 *
	 * <package>
	 * : A package id from the History screen, or the path to a package .zip.
	 *
	 * --key=<key>
	 * : The connection key from the other site.
	 *
	 * [--http-user=<user>]
	 * : Username, when the other site sits behind an HTTP login.
	 *
	 * [--http-password=<password>]
	 * : Its password.
	 *
	 * [--yes]
	 * : Skip the confirmation before an entire site is replaced.
	 *
	 * @since 1.0.0
	 *
	 * @param array<int,string>    $args       Positional arguments.
	 * @param array<string,string> $assoc_args Flags.
	 * @return void
	 */
	public function send( $args, $assoc_args ): void {
		$package_id = (string) $args[0];
		$copied     = false;

		if ( ! preg_match( '/^[a-f0-9]{32}$/', $package_id ) ) {
			if ( ! is_readable( $package_id ) ) {
				WP_CLI::error( 'That package could not be read.' );
			}

			$source     = $package_id;
			$package_id = Package_Store::new_id();
			$target     = Package_Store::path( $package_id );

			if ( is_wp_error( $target ) || ! copy( $source, $target ) ) {
				WP_CLI::error( 'The package could not be copied into the package folder.' );
			}

			$copied = true;
		}

		$path      = Package_Store::path( $package_id );
		$manifest  = is_wp_error( $path ) ? $path : Package_Reader::peek( $path );
		$connected = is_wp_error( $manifest ) ? $manifest : Remote_Site::connect(
			(string) ( $assoc_args['key'] ?? '' ),
			(string) ( $assoc_args['http-user'] ?? '' ),
			(string) ( $assoc_args['http-password'] ?? '' ),
			'full-site' === ( $manifest['kind'] ?? '' ) ? 'full-site' : 'module',
			(int) filesize( (string) $path )
		);

		$job    = new Job( '', array() );
		$task   = new Send_Task( $job->id() );
		$cursor = is_wp_error( $connected ) ? $connected : $task->plan(
			array(
				'package_id'    => $package_id,
				'connection_id' => (string) $connected['connection_id'],
				'name'          => wp_basename( (string) $args[0] ) . ( $copied ? '' : '.zip' ),
			)
		);

		if ( is_wp_error( $cursor ) ) {
			if ( $copied ) {
				Package_Store::delete( $package_id );
			}

			WP_CLI::error( $cursor->get_error_message() );
		}

		foreach ( (array) $connected['findings'] as $finding ) {
			WP_CLI::warning( (string) $finding['message'] );
		}

		if ( 'full-site' === $cursor['kind'] && ! empty( $connected['remote']['auto'] ) ) {
			WP_CLI::confirm( sprintf( 'This replaces the whole of %s with this package: database, uploads, themes and plugins. Continue?', $cursor['host'] ), $assoc_args );
		}

		Step_State::save( $job->id(), $cursor );
		Job_Store::save(
			$job,
			array(
				'type'       => 'export',
				'kind'       => (string) $cursor['kind'],
				'task'       => $task->id(),
				'phase'      => (string) $cursor['phase'],
				// A copy made for this send is not a package History should offer.
				'package_id' => $copied ? '' : $package_id,
				'size'       => (int) $cursor['total'],
				'total'      => (int) $cursor['total'],
				'sent_to'    => (string) $cursor['host'],
			)
		);

		$progress = \WP_CLI\Utils\make_progress_bar( 'Sending to ' . $cursor['host'], (int) $cursor['total'] ); // @phpstan-ignore-line
		$shown    = 0;
		$error    = '';

		while ( '' === $error ) {
			$result = Step_Loop::advance( $job->id(), $task );

			if ( is_wp_error( $result ) ) {
				$error = $result->get_error_message();
				break;
			}

			$progress->tick( max( 0, (int) $result['done'] - $shown ) );
			$shown = (int) $result['done'];

			if ( ! empty( $result['complete'] ) ) {
				if ( 'complete' !== $result['status'] ) {
					$error = 'The send was stopped before it finished. Check the History screen for the reason.';
				}

				break;
			}

			if ( ! empty( $result['detail']['stalled'] ) ) {
				// No browser is waiting, so this is the one place a pause belongs.
				if ( (int) $result['detail']['stalls'] >= 6 ) {
					$error = (string) $result['detail']['message'];
					Job_Store::cancel( $job->id() );
					Step_Loop::abandon( $job->id(), $task );
					break;
				}

				sleep( min( 30, 2 ** (int) $result['detail']['stalls'] ) );
			}
		}

		$progress->finish();

		if ( $copied ) {
			Package_Store::delete( $package_id );
		}

		if ( '' !== $error ) {
			WP_CLI::error( $error );
		}

		$record = (array) Job_Store::get( $job->id() );

		if ( ! empty( $record['imported'] ) ) {
			WP_CLI::success( sprintf( 'Sent to %s and imported there.', $cursor['host'] ) );
			return;
		}

		if ( ! empty( $record['held'] ) ) {
			WP_CLI::warning( sprintf( 'It was not imported there: %s', $record['held'] ) );
		}

		WP_CLI::success( sprintf( 'Delivered to %s. It waits there for review, under Transtrix > Import.', $cursor['host'] ) );
	}

	/**
	 * Create the connection key another site needs to send to this one.
	 *
	 * ## OPTIONS
	 *
	 * [--cancel]
	 * : Cancel the current key instead, and drop anything arriving with it.
	 *
	 * @since 1.0.0
	 *
	 * @subcommand receive-key
	 *
	 * @param array<int,string>    $args       Positional arguments.
	 * @param array<string,string> $assoc_args Flags.
	 * @return void
	 */
	public function receive_key( $args, $assoc_args ): void { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter -- WP-CLI always passes both.
		$current = Connection_Key::current();

		if ( null !== $current && '' !== (string) $current['upload_id'] ) {
			Inbox::discard( (string) $current['upload_id'] );
			Job_Store::fail_upload( (string) $current['upload_id'], 'The connection key was replaced or cancelled.' );
		}

		if ( isset( $assoc_args['cancel'] ) ) {
			Connection_Key::forget();
			WP_CLI::success( 'The connection key was cancelled.' );

			return;
		}

		if ( ! Settings::get( 'allow_receive' ) ) {
			WP_CLI::error( 'Receiving from another site is turned off in Transtrix > Settings.' );
		}

		/** This filter is documented in includes/Rest/Controllers/Receive.php */
		$rest_base = (string) apply_filters( 'transtrix_receive_url', rest_url() );
		$key       = Connection_Key::create( get_current_user_id(), $rest_base, (int) Settings::get( 'key_lifetime_minutes' ) );

		if ( 0 === get_current_user_id() && Settings::get( 'auto_import' ) ) {
			WP_CLI::warning( 'Created without --user, so what arrives will wait for review. Add --user=<administrator> for it to be imported automatically.' );
		}

		WP_CLI::log( $key['text'] );
		WP_CLI::success( $key['expires_at'] ? sprintf( 'Works for any number of sends until %s. Paste it on the other site.', wp_date( 'H:i', (int) $key['expires_at'] ) ) : 'Works for any number of sends until you cancel it (wp transtrix receive-key --cancel). Paste it on the other site.' );
	}

	/**
	 * Step a job to completion, with a progress bar.
	 *
	 * @since 0.1.0
	 *
	 * @param string    $job_id Job id.
	 * @param Steppable $task   The work.
	 * @param string    $label  Progress bar label.
	 * @return array<string,mixed>
	 */
	private function drive( string $job_id, Steppable $task, string $label ): array {
		$progress = null;
		$shown    = 0;

		while ( true ) {
			$result = Step_Loop::advance( $job_id, $task );

			if ( is_wp_error( $result ) ) {
				WP_CLI::error( $result->get_error_message() );
			}

			if ( null === $progress && $result['total'] > 0 ) {
				// phpstan does not see WP-CLI's function-style helpers.
				$progress = \WP_CLI\Utils\make_progress_bar( $label, (int) $result['total'] ); // @phpstan-ignore-line
			}

			if ( null !== $progress ) {
				$progress->tick( max( 0, (int) $result['done'] - $shown ) );
				$shown = (int) $result['done'];
			}

			if ( ! empty( $result['complete'] ) ) {
				break;
			}
		}

		if ( null !== $progress ) {
			$progress->finish();
		}

		$record = Job_Store::get( $job_id );

		if ( null === $record || 'complete' !== $record['status'] ) {
			WP_CLI::error( 'It did not finish. Check the History screen for the reason.' );
		}

		return $record;
	}

	/**
	 * Parse --layers.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,string> $assoc_args Flags.
	 * @return array<int,string>
	 */
	private function layer_list( array $assoc_args ): array {
		if ( ! isset( $assoc_args['layers'] ) ) {
			return Layers::ids();
		}

		return Layers::filter( array_map( 'trim', explode( ',', (string) $assoc_args['layers'] ) ) );
	}

	/**
	 * Look a module up, or stop.
	 *
	 * @since 0.1.0
	 *
	 * @param string $module_id Module id.
	 * @return \Transtrix\Contracts\Module
	 */
	private function module( string $module_id ) {
		$module = Plugin::instance()->modules()->get( $module_id );

		if ( null === $module ) {
			WP_CLI::error( sprintf( 'No module registered with id "%s".', $module_id ) );
		}

		return $module;
	}

	/**
	 * Print every failure or warning by name and reason.
	 *
	 * @since 0.1.0
	 *
	 * @param array<int,array{item:string,reason:string}> $notices Failures or warnings from the report.
	 * @return void
	 */
	private function report_notices( array $notices ): void {
		foreach ( $notices as $notice ) {
			WP_CLI::warning( sprintf( '%s: %s', $notice['item'], $notice['reason'] ) );
		}
	}
}
