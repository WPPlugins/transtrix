<?php
/**
 * Work too large for one request.
 *
 * @package Transtrix
 */

namespace Transtrix\Contracts;

use Transtrix\Runner\Budget;

defined( 'ABSPATH' ) || exit;

/**
 * Anything that cannot finish inside one PHP request.
 *
 * This is the abstraction plans/README.md deferred as Batch_Runner, with the
 * name changed because it has three callers on day one and none of them is a
 * batch of items: a full-site export, a full-site restore, and a search-replace
 * walk. A generic "batch runner" would have been a guess fitted to none of them.
 *
 * Deliberately not Module. A Steppable has no items, no per-item conflict
 * resolution and no partial rollback — routing it through the module system
 * would bend a contract four connectors are built on.
 *
 * @since 0.1.0
 */
interface Steppable {

	/**
	 * A stable id, so a stored job can be resumed by a later request.
	 *
	 * @since 0.1.0
	 *
	 * @return string
	 */
	public function id(): string;

	/**
	 * The starting cursor for a fresh run.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $args Caller's arguments.
	 * @return array<string,mixed>|\WP_Error
	 */
	public function plan( array $args );

	/**
	 * Do as much work as the budget allows, then return.
	 *
	 * Must return an array with:
	 *   cursor   array  the cursor to persist and pass back next time
	 *   done     int    units finished so far
	 *   total    int    units expected in total, 0 while unknown
	 *   complete bool   whether there is nothing left to do
	 *   failures array  [ [ item, reason ], ... ] — named, never swallowed
	 *   detail   array  optional; passed to the client as-is, never read here
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $cursor Cursor from the previous step.
	 * @param Budget              $budget How much work this step may do.
	 * @return array<string,mixed>|\WP_Error
	 */
	public function step( array $cursor, Budget $budget );

	/**
	 * Close the work off once complete() is true.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $cursor Final cursor.
	 * @return array<string,mixed>|\WP_Error Fields merged into the job record.
	 */
	public function finish( array $cursor );

	/**
	 * Throw away a cancelled or failed run's partial work.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $cursor Cursor as far as it got.
	 * @return void
	 */
	public function cleanup( array $cursor ): void;

	/**
	 * Phases during which cancellation is refused.
	 *
	 * A restore that has begun swapping tables cannot be stopped half way.
	 * Anything that can always be abandoned returns an empty array.
	 *
	 * @since 0.1.0
	 *
	 * @return array<int,string>
	 */
	public function uncancellable_phases(): array;
}
