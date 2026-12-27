<?php
/**
 * Which Steppable a stored job belongs to.
 *
 * @package Transtrix
 */

namespace Transtrix\Fullsite;

use Transtrix\Contracts\Steppable;
use Transtrix\Import\Import_Task;
use Transtrix\Runner\Job_Store;
use Transtrix\Transport\Send_Task;

defined( 'ABSPATH' ) || exit;

/**
 * The step endpoint needs it to drive a job; the garbage sweep needs it to
 * throw away the staged work of a job whose tab went away.
 *
 * @since 0.1.0
 */
class Tasks {

	/**
	 * The Steppable a stored job belongs to.
	 *
	 * @since 0.1.0
	 * @since 0.2.0 Also returns stepped import jobs.
	 * @since 1.0.0 Knows the send-package task.
	 *
	 * @param string $job_id Job id.
	 * @return Steppable|null
	 */
	public static function for_job( string $job_id ): ?Steppable {
		$record = Job_Store::get( $job_id );

		if ( null === $record || empty( $record['task'] ) ) {
			return null;
		}

		$tasks = array(
			'full-site-export'  => Full_Site_Exporter::class,
			'full-site-restore' => Full_Site_Restorer::class,
			Import_Task::ID     => Import_Task::class,
			Send_Task::ID       => Send_Task::class,
		);

		if ( ! isset( $tasks[ $record['task'] ] ) ) {
			return null;
		}

		$class = $tasks[ $record['task'] ];

		return new $class( $job_id );
	}
}
