<?php
/**
 * A package import, driven one step at a time.
 *
 * @package Transtrix
 */

namespace Transtrix\Import;

use Transtrix\Contracts\Module;
use Transtrix\Contracts\Steppable;
use Transtrix\Package\Package_Reader;
use Transtrix\Plugin;
use Transtrix\Result\Report;
use Transtrix\Runner\Budget;
use Transtrix\Runner\Job;
use Transtrix\Runner\Job_Cancelled;
use Transtrix\Runner\Job_Store;
use WP_Error;

defined( 'ABSPATH' ) || exit;

/**
 * Three_Pass_Importer behind the Steppable contract (invariant A8).
 *
 * The package is unpacked and checked once, when the import starts; every
 * step reopens that copy. What an import wrote stays when it fails: History
 * offers the undo, and a retry that keeps existing items picks up from there.
 * Only a cancelled import is rolled back.
 *
 * @since 0.2.0
 */
class Import_Task implements Steppable {

	/**
	 * Task id stored on the job record.
	 */
	const ID = 'module-import';

	/**
	 * Job id.
	 *
	 * @var string
	 */
	private $job_id;

	/**
	 * Per-object write check, or null to allow all.
	 *
	 * @var callable|null
	 */
	private $can_write;

	/**
	 * Constructor.
	 *
	 * @param string        $job_id    Job id.
	 * @param callable|null $can_write (array $postarr, int $existing_id) => bool.
	 */
	public function __construct( string $job_id, ?callable $can_write = null ) {
		$this->job_id    = $job_id;
		$this->can_write = $can_write;
	}

	/**
	 * Stable id.
	 *
	 * @return string
	 */
	public function id(): string {
		return self::ID;
	}

	/**
	 * Unpack and check the package, and refuse one this site cannot take.
	 *
	 * @param array<string,mixed> $args path, module_id, strategy, skip_missing.
	 * @return array<string,mixed>|WP_Error
	 */
	public function plan( array $args ) {
		$module = self::module( (string) ( $args['module_id'] ?? '' ) );

		if ( is_wp_error( $module ) ) {
			return $module;
		}

		$reader = new Package_Reader( (string) ( $args['path'] ?? '' ) );
		$valid  = $reader->validate();

		if ( is_wp_error( $valid ) ) {
			return $valid;
		}

		$cursor = array(
			'package'      => $reader->work_dir(),
			'module_id'    => $module->id(),
			'strategy'     => (string) ( $args['strategy'] ?? Conflict_Resolver::SKIP ),
			'skip_missing' => ! empty( $args['skip_missing'] ),
		);

		$importer = $this->importer( $reader, $module, $cursor );
		$blockers = $importer->blockers();

		if ( array() !== $blockers ) {
			$reader->cleanup();

			return new WP_Error( 'transtrix_import_blocked', implode( ' ', $blockers ), array( 'blockers' => $blockers ) );
		}

		$cursor['import'] = $importer->start();
		$cursor['phase']  = $cursor['import']['phase'];

		return $cursor;
	}

	/**
	 * Import records until the budget runs out.
	 *
	 * @param array<string,mixed> $cursor Cursor from the previous step.
	 * @param Budget              $budget How much work this step may do.
	 * @return array<string,mixed>|WP_Error
	 */
	public function step( array $cursor, Budget $budget ) {
		$module = self::module( (string) ( $cursor['module_id'] ?? '' ) );
		$reader = is_wp_error( $module ) ? $module : Package_Reader::reopen( (string) ( $cursor['package'] ?? '' ) );

		if ( is_wp_error( $reader ) ) {
			return $reader;
		}

		try {
			$cursor['import'] = $this->importer( $reader, $module, $cursor )->step( (array) $cursor['import'], $budget );
		} catch ( Job_Cancelled $cancelled ) {
			// Already rolled back. The job reads cancelled, which ends the run.
			unset( $cancelled );
		}

		$cursor['phase'] = $cursor['import']['phase'];

		return array(
			'cursor'   => $cursor,
			'done'     => (int) $cursor['import']['at'],
			'total'    => (int) $cursor['import']['total'],
			'complete' => 'done' === $cursor['phase'],
		);
	}

	/**
	 * The report, for the job record; and the unpacked copy goes.
	 *
	 * @param array<string,mixed> $cursor Final cursor.
	 * @return array<string,mixed>
	 */
	public function finish( array $cursor ) {
		$report = Report::from_array( (array) ( $cursor['import']['report'] ?? array() ) );

		self::remove_package( $cursor );

		return array(
			'counts'   => $report->counts(),
			'failures' => $report->failures(),
			'warnings' => $report->warnings(),
		);
	}

	/**
	 * Remove the unpacked copy, and undo a cancelled import.
	 *
	 * A cancel that lands between two steps finds no step to roll back in;
	 * this is where its writes go. A failed import keeps them for History.
	 *
	 * @param array<string,mixed> $cursor Cursor as far as it got.
	 * @return void
	 */
	public function cleanup( array $cursor ): void {
		$restore = 'cancelled' === Job_Store::status( $this->job_id ) ? Restore_Point::load( $this->job_id ) : null;
		$module  = self::module( (string) ( $cursor['module_id'] ?? '' ) );

		if ( null !== $restore && ! is_wp_error( $module ) ) {
			$restore->rollback( $module );
		}

		self::remove_package( $cursor );
	}

	/**
	 * An import can always be stopped.
	 *
	 * @return array<int,string>
	 */
	public function uncancellable_phases(): array {
		return array();
	}

	/**
	 * The engine for one step.
	 *
	 * @param Package_Reader      $reader The unpacked package.
	 * @param Module              $module The module that wrote it.
	 * @param array<string,mixed> $cursor Holds strategy and skip_missing.
	 * @return Three_Pass_Importer
	 */
	private function importer( Package_Reader $reader, Module $module, array $cursor ): Three_Pass_Importer {
		return new Three_Pass_Importer(
			$reader,
			$module,
			new Conflict_Resolver( (string) $cursor['strategy'] ),
			Job::resume( $this->job_id, $module->id() ),
			$this->can_write,
			(bool) $cursor['skip_missing']
		);
	}

	/**
	 * A registered module by id.
	 *
	 * @param string $module_id Module id.
	 * @return Module|WP_Error
	 */
	private static function module( string $module_id ) {
		$module = Plugin::instance()->modules()->get( $module_id );

		return null === $module
			? new WP_Error( 'transtrix_unknown_module', __( 'That module is not available on this site.', 'transtrix' ) )
			: $module;
	}

	/**
	 * Delete the unpacked copy of the package.
	 *
	 * @param array<string,mixed> $cursor Cursor naming it.
	 * @return void
	 */
	private static function remove_package( array $cursor ): void {
		$reader = Package_Reader::reopen( (string) ( $cursor['package'] ?? '' ) );

		if ( ! is_wp_error( $reader ) ) {
			$reader->cleanup();
		}
	}
}
