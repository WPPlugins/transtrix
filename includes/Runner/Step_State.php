<?php
/**
 * Resumable cursor state for one stepped job.
 *
 * @package Transtrix
 */

namespace Transtrix\Runner;

use Transtrix\Package\Package_Store;
use WP_Error;

defined( 'ABSPATH' ) || exit;

/**
 * One option per job, deliberately not part of Job_Store.
 *
 * Job_Store rewrites all fifty records on every call and has no locking, so a
 * step write racing a cancel silently drops one of them. That is harmless when
 * every run is synchronous and a correctness bug the moment runs are stepped.
 *
 * Unbounded lists — a two-hundred-thousand-path file list, the archive's entry
 * table — never come here. They live in the job's work directory, because an
 * option row is the wrong place for megabytes.
 *
 * @since 0.1.0
 */
class Step_State {

	/**
	 * Option name prefix.
	 */
	const PREFIX = 'transtrix_fullsite_state_';

	/**
	 * Bump when the cursor's shape changes. Unknown schema fails loudly.
	 */
	const SCHEMA = 1;

	/**
	 * Read a job's cursor.
	 *
	 * @since 0.1.0
	 *
	 * @param string $job_id Job id.
	 * @return array<string,mixed>|null|WP_Error Null when there is none, WP_Error when it is unusable.
	 */
	public static function load( string $job_id ) {
		$stored = get_option( self::option( $job_id ) );

		if ( false === $stored ) {
			return null;
		}

		if ( ! is_array( $stored ) || ! isset( $stored['schema'] ) ) {
			return new WP_Error(
				'transtrix_state_unreadable',
				__( 'The saved progress cannot be read. Start it again.', 'transtrix' )
			);
		}

		if ( self::SCHEMA !== (int) $stored['schema'] ) {
			return new WP_Error(
				'transtrix_state_schema',
				__( 'This was started by a different version of the plugin. Start it again.', 'transtrix' )
			);
		}

		return $stored;
	}

	/**
	 * Write a job's cursor.
	 *
	 * @since 0.1.0
	 *
	 * @param string              $job_id Job id.
	 * @param array<string,mixed> $state  Cursor.
	 * @return void
	 */
	public static function save( string $job_id, array $state ): void {
		$state['schema']     = self::SCHEMA;
		$state['updated_at'] = gmdate( 'c' );

		update_option( self::option( $job_id ), $state, false );
	}

	/**
	 * Drop a job's cursor.
	 *
	 * @since 0.1.0
	 *
	 * @param string $job_id Job id.
	 * @return void
	 */
	public static function forget( string $job_id ): void {
		delete_option( self::option( $job_id ) );
	}

	/**
	 * The job's work directory, created on first use.
	 *
	 * Holds only bookkeeping — the file list and the archive entry table. No
	 * content is ever staged here: copying a site's uploads into a work
	 * directory before archiving them needs twice the disk, on exactly the
	 * hosts least likely to have it.
	 *
	 * @since 0.1.0
	 *
	 * @param string $job_id Job id.
	 * @return string|WP_Error Trailing-slashed path.
	 */
	public static function work_dir( string $job_id ) {
		if ( 1 !== preg_match( '/^[A-Za-z0-9_.]{1,64}$/', $job_id ) ) {
			return new WP_Error( 'transtrix_invalid_job_id', __( 'That export or import could not be found.', 'transtrix' ) );
		}

		$dir = Package_Store::dir();

		if ( is_wp_error( $dir ) ) {
			return $dir;
		}

		$work = $dir . 'work/' . $job_id . '/';

		if ( ! wp_mkdir_p( $work ) ) {
			return new WP_Error( 'transtrix_work_dir_failed', __( 'A temporary folder could not be created. Check that the uploads folder is writable.', 'transtrix' ) );
		}

		return $work;
	}

	/**
	 * Remove a job's work directory and everything in it.
	 *
	 * @since 0.1.0
	 *
	 * @param string $job_id Job id.
	 * @return void
	 */
	public static function clean_work_dir( string $job_id ): void {
		$work = self::work_dir( $job_id );

		if ( is_wp_error( $work ) || ! is_dir( $work ) ) {
			return;
		}

		foreach ( (array) glob( $work . '*' ) as $file ) {
			if ( is_file( $file ) ) {
				wp_delete_file( $file );
			}
		}

		@rmdir( $work ); // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged, WordPress.WP.AlternativeFunctions.file_system_operations_rmdir -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.
	}

	/**
	 * Option name for a job.
	 *
	 * @since 0.1.0
	 *
	 * @param string $job_id Job id.
	 * @return string
	 */
	private static function option( string $job_id ): string {
		return self::PREFIX . preg_replace( '/[^A-Za-z0-9_.]/', '', $job_id );
	}
}
