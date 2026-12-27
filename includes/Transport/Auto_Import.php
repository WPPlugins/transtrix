<?php
/**
 * Imports a package another site sent, without anyone opening this site.
 *
 * @package Transtrix
 */

namespace Transtrix\Transport;

use Transtrix\Contracts\Steppable;
use Transtrix\Fullsite\Full_Site_Restorer;
use Transtrix\Fullsite\Layers;
use Transtrix\Fullsite\Tasks;
use Transtrix\Import\Import_Task;
use Transtrix\Package\Package_Reader;
use Transtrix\Package\Package_Store;
use Transtrix\Plugin;
use Transtrix\Runner\Job;
use Transtrix\Runner\Job_Store;
use Transtrix\Runner\Step_Loop;
use Transtrix\Runner\Step_State;
use Transtrix\Settings;
use WP_Error;

defined( 'ABSPATH' ) || exit;

/**
 * Starts and steps the same two jobs the admin screens start: a module import
 * or a whole-site restore. Nothing here is a second import path. The only
 * difference is who asks for the next step: the sending site, holding the
 * connection key, instead of a browser on this one.
 *
 * The caller sets the current user first. Every capability check below, and
 * every check inside the import, is that user's.
 *
 * @since 1.0.0
 */
class Auto_Import {

	/**
	 * Plan the import of a stored package and record its job.
	 *
	 * A package this site cannot take comes back as an error with nothing
	 * recorded: the package stays stored, as an arrival waiting for review.
	 *
	 * @param string   $package_id Stored package.
	 * @param callable $can_write  Whether the current user may write one post; see Import_Task.
	 * @return array<string,mixed>|WP_Error The job record.
	 */
	public static function start( string $package_id, callable $can_write ) {
		$path     = Package_Store::path( $package_id );
		$manifest = is_wp_error( $path ) ? $path : Package_Reader::peek( $path );

		if ( is_wp_error( $manifest ) ) {
			return $manifest;
		}

		if ( 'full-site' === ( $manifest['kind'] ?? '' ) ) {
			return self::start_restore( $package_id );
		}

		$module_id = Package_Reader::module_id( $path );
		$module    = '' === $module_id ? null : Plugin::instance()->modules()->get( $module_id );

		if ( null === $module ) {
			return new WP_Error( 'transtrix_unknown_module', __( 'What this package holds cannot be imported there: the plugin it came from is not active on that site.', 'transtrix' ) );
		}

		$job    = new Job( $module_id );
		$task   = new Import_Task( $job->id(), $can_write );
		$cursor = $task->plan(
			array(
				'path'         => $path,
				'module_id'    => $module_id,
				'strategy'     => (string) Settings::get( 'default_conflict' ),
				// Nobody is there to choose, so it does what the screen's "Continue without them" does, and reports it.
				'skip_missing' => true,
			)
		);

		if ( is_wp_error( $cursor ) ) {
			return $cursor;
		}

		Step_State::save( $job->id(), $cursor );

		return Job_Store::save(
			$job,
			array(
				'type'       => 'import',
				'package_id' => $package_id,
				'task'       => $task->id(),
				'phase'      => (string) $cursor['phase'],
				'total'      => (int) $cursor['import']['total'],
			)
		);
	}

	/**
	 * Take the next step of a job start() recorded.
	 *
	 * @param string   $job_id    Job id.
	 * @param callable $can_write See start().
	 * @return array<string,mixed>|WP_Error Step progress; the whole job record once complete.
	 */
	public static function step( string $job_id, callable $can_write ) {
		$task = self::task( $job_id, $can_write );

		if ( null === $task ) {
			return new WP_Error( 'transtrix_job_not_steppable', __( 'The import on the other site can’t be continued. Send it again.', 'transtrix' ) );
		}

		$result = Step_Loop::advance( $job_id, $task );

		if ( is_wp_error( $result ) || empty( $result['complete'] ) ) {
			return $result;
		}

		$record = (array) Job_Store::get( $job_id );

		// A finished module import no longer needs its file; a restore's is handled by the restorer.
		if ( 'complete' === ( $result['status'] ?? '' ) && $task instanceof Import_Task ) {
			Job_Store::release_upload( (string) ( $record['package_id'] ?? '' ) );
		}

		return array_merge( $result, $record );
	}

	/**
	 * Stop a running import if it has not passed the point of no return.
	 *
	 * @param string $job_id Job id.
	 * @return void
	 */
	public static function stop( string $job_id ): void {
		$task = self::task( $job_id, null );

		if ( null === $task || ! Step_Loop::is_cancellable( $job_id, $task ) ) {
			return;
		}

		Job_Store::cancel( $job_id );
		Step_Loop::abandon( $job_id, $task );
	}

	/**
	 * How far a running import has got, for the Import screen.
	 *
	 * @param string $job_id Job id.
	 * @return array{job_id:string,kind:string,done:int,total:int}|null
	 */
	public static function progress( string $job_id ): ?array {
		$record = '' === $job_id ? null : Job_Store::get( $job_id );

		if ( null === $record || in_array( $record['status'], Job_Store::TERMINAL, true ) ) {
			return null;
		}

		return array(
			'job_id' => $job_id,
			'kind'   => (string) ( $record['kind'] ?? 'module' ),
			'done'   => (int) ( $record['done'] ?? 0 ),
			'total'  => (int) ( $record['total'] ?? 0 ),
		);
	}

	/**
	 * Plan a whole-site restore the way the Import screen does.
	 *
	 * @param string $package_id Stored package.
	 * @return array<string,mixed>|WP_Error The job record.
	 */
	private static function start_restore( string $package_id ) {
		$job      = new Job( 'full-site', array() );
		$restorer = new Full_Site_Restorer( $job->id() );

		// Restoring plugins or themes installs their code, so it needs the same capability as installing them.
		$layers = array_values(
			array_diff(
				Layers::ids(),
				current_user_can( 'install_plugins' ) ? array() : array( Layers::PLUGINS ),
				current_user_can( 'install_themes' ) ? array() : array( Layers::THEMES )
			)
		);

		$cursor = $restorer->plan(
			array(
				'package_id' => $package_id,
				'layers'     => $layers,
				'rewrite_to' => home_url(),
			)
		);

		if ( is_wp_error( $cursor ) ) {
			return $cursor;
		}

		Step_State::save( $job->id(), $cursor );

		return Job_Store::save(
			$job,
			array(
				'type'       => 'import',
				'kind'       => 'full-site',
				'task'       => $restorer->id(),
				'status'     => 'running',
				'phase'      => (string) $cursor['phase'],
				'package_id' => (string) $cursor['package_id'],
				'total'      => (int) $cursor['total'],
			)
		);
	}

	/**
	 * The task behind a job, with the write check a module import needs.
	 *
	 * @param string        $job_id    Job id.
	 * @param callable|null $can_write See start().
	 * @return Steppable|null
	 */
	private static function task( string $job_id, ?callable $can_write ): ?Steppable {
		$record = Job_Store::get( $job_id );

		if ( null !== $record && Import_Task::ID === ( $record['task'] ?? '' ) ) {
			return new Import_Task( $job_id, $can_write );
		}

		return Tasks::for_job( $job_id );
	}
}
