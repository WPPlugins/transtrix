<?php
/**
 * What an exporter must provide.
 *
 * @package Transtrix
 */

namespace Transtrix\Contracts;

use Transtrix\Result\Report;
use Transtrix\Runner\Job;

defined( 'ABSPATH' ) || exit;

/**
 * One method, derived from Core_Exporter once it worked.
 *
 * Deliberately narrow: everything an exporter needs to know about which objects
 * to move is already in the Job and the Module. Phase 4 is the first second
 * implementation, and the moment this shape gets judged.
 *
 * @since 0.1.0
 */
interface Exporter {

	/**
	 * Write the job's objects to a package file.
	 *
	 * @since 0.1.0
	 *
	 * @param Job    $job  The export job.
	 * @param string $path Destination zip path.
	 * @return Report|\WP_Error
	 */
	public function export( Job $job, string $path );
}
