<?php
/**
 * What an importer must provide.
 *
 * @package Transtrix
 */

namespace Transtrix\Contracts;

use Transtrix\Result\Dry_Run_Result;
use Transtrix\Result\Report;
use Transtrix\Runner\Job;

defined( 'ABSPATH' ) || exit;

/**
 * Dry run and run, derived from Core_Importer once it worked.
 *
 * Both take the same arguments on purpose: a dry run that cannot be called
 * exactly like the real run is a dry run that will eventually disagree with it.
 */
interface Importer {

	/**
	 * Report what importing the package would do, writing nothing.
	 *
	 * @param Job    $job          The import job.
	 * @param string $path         Package path.
	 * @param string $strategy     Conflict strategy.
	 * @param bool   $skip_missing Leave out types this site does not register.
	 * @return Dry_Run_Result|\WP_Error
	 */
	public function dry_run( Job $job, string $path, string $strategy = 'skip', bool $skip_missing = false );

	/**
	 * Import the package.
	 *
	 * @param Job    $job          The import job.
	 * @param string $path         Package path.
	 * @param string $strategy     Conflict strategy.
	 * @param bool   $skip_missing Leave out types this site does not register.
	 * @return Report|\WP_Error
	 */
	public function import( Job $job, string $path, string $strategy = 'skip', bool $skip_missing = false );
}
