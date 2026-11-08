<?php
/**
 * Outcome of an export or import.
 *
 * @package Transtrix
 */

namespace Transtrix\Result;

defined( 'ABSPATH' ) || exit;

/**
 * What happened: created, updated, skipped, failed — plus warnings.
 *
 * A failure keeps the item's name and the reason, because a report that says
 * "3 failed" without naming them is the fake-success behaviour this product
 * exists to replace.
 *
 * A warning is the other half of that honesty. An object that was written but
 * whose link to something else could not be followed has not failed, and
 * counting it as a failure tells the user that dozens of things broke when
 * nothing did. Warnings are named and counted separately, and never inflate
 * the failure count.
 *
 * @since 0.1.0
 */
class Report {

	/**
	 * Counters keyed by outcome.
	 *
	 * @var array<string,int>
	 */
	private $counts = array(
		'created' => 0,
		'updated' => 0,
		'skipped' => 0,
		'failed'  => 0,
		'warned'  => 0,
	);

	/**
	 * Failures, each with an item label and a reason.
	 *
	 * @var array<int,array{item:string,reason:string}>
	 */
	private $failures = array();

	/**
	 * Warnings, each with an item label and a reason.
	 *
	 * @var array<int,array{item:string,reason:string}>
	 */
	private $warnings = array();

	/**
	 * Record a created item.
	 *
	 * @since 0.1.0
	 *
	 * @return void
	 */
	public function add_created(): void {
		++$this->counts['created'];
	}

	/**
	 * Record an updated item.
	 *
	 * @since 0.1.0
	 *
	 * @return void
	 */
	public function add_updated(): void {
		++$this->counts['updated'];
	}

	/**
	 * Record a skipped item.
	 *
	 * @since 0.1.0
	 *
	 * @return void
	 */
	public function add_skipped(): void {
		++$this->counts['skipped'];
	}

	/**
	 * Record a failure by name and reason.
	 *
	 * @since 0.1.0
	 *
	 * @param string $item   Human-readable item label.
	 * @param string $reason Why it failed.
	 * @return void
	 */
	public function add_failure( string $item, string $reason ): void {
		++$this->counts['failed'];
		$this->failures[] = array(
			'item'   => $item,
			'reason' => $reason,
		);
	}

	/**
	 * Record a warning by name and reason.
	 *
	 * For something that was written but is not wholly right — a reference that
	 * pointed at an object the package does not contain, a taxonomy this site
	 * does not register. The import continues and the object stands.
	 *
	 * @since 0.1.0
	 *
	 * @param string $item   Human-readable item label.
	 * @param string $reason What could not be completed.
	 * @return void
	 */
	public function add_warning( string $item, string $reason ): void {
		++$this->counts['warned'];
		$this->warnings[] = array(
			'item'   => $item,
			'reason' => $reason,
		);
	}

	/**
	 * One counter.
	 *
	 * @since 0.1.0
	 *
	 * @param string $outcome One of created, updated, skipped, failed, warned.
	 * @return int
	 */
	public function count( string $outcome ): int {
		return isset( $this->counts[ $outcome ] ) ? $this->counts[ $outcome ] : 0;
	}

	/**
	 * All counters.
	 *
	 * @since 0.1.0
	 *
	 * @return array<string,int>
	 */
	public function counts(): array {
		return $this->counts;
	}

	/**
	 * Every failure, with its reason.
	 *
	 * @since 0.1.0
	 *
	 * @return array<int,array{item:string,reason:string}>
	 */
	public function failures(): array {
		return $this->failures;
	}

	/**
	 * Every warning, with its reason.
	 *
	 * @since 0.1.0
	 *
	 * @return array<int,array{item:string,reason:string}>
	 */
	public function warnings(): array {
		return $this->warnings;
	}

	/**
	 * Whether anything warned.
	 *
	 * @since 0.1.0
	 *
	 * @return bool
	 */
	public function has_warnings(): bool {
		return $this->counts['warned'] > 0;
	}

	/**
	 * Whether anything failed.
	 *
	 * @since 0.1.0
	 *
	 * @return bool
	 */
	public function has_failures(): bool {
		return $this->counts['failed'] > 0;
	}

	/**
	 * Everything recorded so far, so a stepped import can carry it to its next request.
	 *
	 * @since 0.2.0
	 *
	 * @return array<string,array<int|string,mixed>>
	 */
	public function to_array(): array {
		return array(
			'counts'   => $this->counts,
			'failures' => $this->failures,
			'warnings' => $this->warnings,
		);
	}

	/**
	 * Rebuild a report saved with to_array().
	 *
	 * @since 0.2.0
	 *
	 * @param array<string,mixed> $saved Saved report.
	 * @return self
	 */
	public static function from_array( array $saved ): self {
		$report = new self();

		$report->counts   = array_merge( $report->counts, array_map( 'intval', (array) ( $saved['counts'] ?? array() ) ) );
		$report->failures = array_values( (array) ( $saved['failures'] ?? array() ) );
		$report->warnings = array_values( (array) ( $saved['warnings'] ?? array() ) );

		return $report;
	}
}
