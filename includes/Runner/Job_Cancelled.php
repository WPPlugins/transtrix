<?php
/**
 * Thrown when a single-request job sees it was cancelled.
 *
 * @package Transtrix
 */

namespace Transtrix\Runner;

defined( 'ABSPATH' ) || exit;

/**
 * The page that started the job closed or reloaded, and the job stops with it.
 */
class Job_Cancelled extends \RuntimeException {

	/**
	 * Throw when the job has been cancelled by another request.
	 *
	 * Job_Store::status() reads past the object cache, so the next update()
	 * in this request also sees the cancel instead of overwriting it.
	 *
	 * @param string $job_id Job id.
	 * @return void
	 * @throws Job_Cancelled When the job was cancelled.
	 */
	public static function check( string $job_id ): void {
		if ( 'cancelled' === Job_Store::status( $job_id ) ) {
			throw new self( $job_id ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- caught, never printed.
		}
	}
}
