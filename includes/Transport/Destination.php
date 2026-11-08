<?php
/**
 * Where a finished package goes.
 *
 * @package Transtrix
 */

namespace Transtrix\Transport;

defined( 'ABSPATH' ) || exit;

/**
 * One seam, so that later destinations are a class rather than a branch.
 *
 * Direct site-to-site push and cloud storage both land here eventually, and
 * both are later phases — see docs/07-transport-and-full-site.md. Only the
 * local file is implemented now, on purpose: an interface written against one
 * real caller and two imagined ones is a guess, and the imagined ones are
 * exactly the shapes that turn out wrong.
 *
 * @since 0.1.0
 */
interface Destination {

	/**
	 * A stable id.
	 *
	 * @since 0.1.0
	 *
	 * @return string
	 */
	public function id(): string;

	/**
	 * Human label for the UI.
	 *
	 * @since 0.1.0
	 *
	 * @return string
	 */
	public function label(): string;

	/**
	 * Take delivery of a package.
	 *
	 * @since 0.1.0
	 *
	 * @param string              $path Path to the finished package.
	 * @param array<string,mixed> $meta Package id, kind, size.
	 * @return array<string,mixed>|\WP_Error What the UI needs to reach it.
	 */
	public function write( string $path, array $meta );
}
