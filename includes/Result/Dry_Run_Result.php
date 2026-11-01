<?php
/**
 * What an import would do.
 *
 * @package Transtrix
 */

namespace Transtrix\Result;

defined( 'ABSPATH' ) || exit;

/**
 * The answer to "what happens if I click import?".
 *
 * Counts are produced by the same resolver the real run uses, so a dry run that
 * says "3 updated" and a run that updates 4 is a bug, not a rounding difference.
 */
class Dry_Run_Result {

	/**
	 * Planned outcomes.
	 *
	 * @var array<string,int>
	 */
	private $counts = array(
		'create' => 0,
		'update' => 0,
		'skip'   => 0,
		'media'  => 0,
	);

	/**
	 * References that would not resolve, as item label => ids.
	 *
	 * @var array<string,int[]>
	 */
	private $unresolved = array();

	/**
	 * Reasons the import cannot run on this site at all.
	 *
	 * @var string[]
	 */
	private $blockers = array();

	/**
	 * Types the import could leave out to get past its blockers.
	 *
	 * @var string[]
	 */
	private $skippable = array();

	/**
	 * Record a reason the import must not run.
	 *
	 * @param string $reason A sentence the site owner can act on.
	 * @return void
	 */
	public function add_blocker( string $reason ): void {
		$this->blockers[] = $reason;
	}

	/**
	 * Reasons the import cannot run. Empty when it may.
	 *
	 * @return string[]
	 */
	public function blockers(): array {
		return $this->blockers;
	}

	/**
	 * Record the types that, left out, would let the import run.
	 *
	 * @param string[] $types Post type slugs.
	 * @return void
	 */
	public function set_skippable( array $types ): void {
		$this->skippable = array_values( $types );
	}

	/**
	 * Types the import could leave out to get past its blockers. Empty when
	 * leaving them out would not help.
	 *
	 * @return string[]
	 */
	public function skippable(): array {
		return $this->skippable;
	}

	/**
	 * Record a planned action.
	 *
	 * @param string $action One of create, update, skip, media.
	 * @return void
	 */
	public function add( string $action ): void {
		if ( isset( $this->counts[ $action ] ) ) {
			++$this->counts[ $action ];
		}
	}

	/**
	 * Record references that would be left pointing at nothing.
	 *
	 * @param string $item Item label, so the UI can name it.
	 * @param int[]  $ids  Ids that would not resolve.
	 * @return void
	 */
	public function add_unresolved( string $item, array $ids ): void {
		if ( array() === $ids ) {
			return;
		}

		$existing                  = isset( $this->unresolved[ $item ] ) ? $this->unresolved[ $item ] : array();
		$this->unresolved[ $item ] = array_values( array_unique( array_merge( $existing, array_map( 'intval', $ids ) ) ) );
	}

	/**
	 * Planned counts.
	 *
	 * @return array<string,int>
	 */
	public function counts(): array {
		return $this->counts;
	}

	/**
	 * One planned count.
	 *
	 * @param string $action Action name.
	 * @return int
	 */
	public function count( string $action ): int {
		return isset( $this->counts[ $action ] ) ? $this->counts[ $action ] : 0;
	}

	/**
	 * References that would not resolve.
	 *
	 * @return array<string,int[]>
	 */
	public function unresolved(): array {
		return $this->unresolved;
	}
}
