<?php
/**
 * Which Steppable a stored whole-site job belongs to.
 *
 * @package Transtrix
 */

namespace Transtrix\Fullsite;

use Transtrix\Contracts\Steppable;
use Transtrix\Runner\Job_Store;

defined( 'ABSPATH' ) || exit;

/**
 * The step endpoint needs it to drive a job; the garbage sweep needs it to
 * throw away the staged work of a job whose tab went away.
 */
class Tasks {

	/**
	 * The Steppable a stored job belongs to.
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
		);

		if ( ! isset( $tasks[ $record['task'] ] ) ) {
			return null;
		}

		$class = $tasks[ $record['task'] ];

		return new $class( $job_id );
	}
}
