<?php
/**
 * What a whole-site archive would weigh, before building one.
 *
 * @package Transtrix
 */

namespace Transtrix\Fullsite;

defined( 'ABSPATH' ) || exit;

/**
 * Feeds the numbers the export screen shows against each layer.
 *
 * The screen adds up only the layers that are ticked, so this returns them
 * separately and never a total. A total computed here and a total shown there
 * are two numbers that will eventually disagree.
 *
 * @since 0.1.0
 */
class Estimator {

	/**
	 * Transient holding the last measurement.
	 */
	const CACHE = 'transtrix_estimate';

	/**
	 * How long a measurement is reused.
	 *
	 * Measuring walks every file under uploads, themes and plugins, which on a
	 * real site is tens of thousands of stat calls and on a developer's site
	 * may include a node_modules tree. The number only has to be good enough to
	 * choose which layers to include, so re-counting it on every visit to the
	 * screen is work nobody asked for.
	 */
	const CACHE_SECONDS = 300;

	/**
	 * Per-layer sizes and counts.
	 *
	 * @since 0.1.0
	 *
	 * @param bool $fresh Skip the cache and measure again.
	 * @return array<int,array<string,mixed>>
	 */
	public static function layers( bool $fresh = false ): array {
		if ( ! $fresh ) {
			$cached = get_transient( self::CACHE );

			if ( is_array( $cached ) ) {
				return $cached;
			}
		}

		$measured = self::measure_layers();

		set_transient( self::CACHE, $measured, self::CACHE_SECONDS );

		return $measured;
	}

	/**
	 * Measure every layer, for real.
	 *
	 * @since 0.1.0
	 *
	 * @return array<int,array<string,mixed>>
	 */
	private static function measure_layers(): array {
		$described = Layers::describe();
		$out       = array();

		foreach ( Layers::ids() as $id ) {
			$measure = Layers::DATABASE === $id ? self::database() : File_Archiver::measure( $id );

			$out[] = array(
				'id'          => $id,
				'label'       => $described[ $id ]['label'],
				'description' => $described[ $id ]['description'],
				'bytes'       => $measure['bytes'],
				'items'       => $measure['count'],
			);
		}

		return $out;
	}

	/**
	 * Free disk space where the archive is written, or 0 when unknown.
	 *
	 * @since 0.1.0
	 * @since 1.0.0 Checks the function exists; a disabled one is undefined on PHP 8.
	 *
	 * @param string $dir Directory.
	 * @return int
	 */
	public static function free_space( string $dir ): int {
		$free = function_exists( 'disk_free_space' ) ? @disk_free_space( $dir ) : false; // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged -- failure is expected and handled through the return value.

		// A host can disable the call: undefined on PHP 8, false on failure.
		// Treat both as "unknown" rather than "full".
		return false === $free ? 0 : (int) $free;
	}

	/**
	 * Roughly how large the database layer is, and how many tables it covers.
	 *
	 * Data plus index length from information_schema is an estimate, which is
	 * all the screen needs. The dump is plain SQL so it runs larger than the
	 * stored size, and it is gzipped on the way in so it lands smaller again.
	 *
	 * @since 0.1.0
	 *
	 * @return array{count:int,bytes:int}
	 */
	public static function database(): array {
		global $wpdb;

		$tables = Db_Dumper::tables();

		if ( array() === $tables ) {
			return array(
				'count' => 0,
				'bytes' => 0,
			);
		}

		$placeholders = implode( ',', array_fill( 0, count( $tables ), '%s' ) );

		// The placeholder list is built from a count, never from input, so the
		// query is still fully prepared — the sniff just cannot see a literal
		// %s in the string it is handed.
		// phpcs:disable WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL, WordPress.DB.PreparedSQLPlaceholders -- identifiers are validated plain names or the plugin's own; values are prepared.
		$bytes = $wpdb->get_var(
			$wpdb->prepare(
				'SELECT SUM(data_length + index_length) FROM information_schema.TABLES WHERE table_schema = DATABASE() AND table_name IN (' . $placeholders . ')',
				$tables
			)
		);
		// phpcs:enable WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL, WordPress.DB.PreparedSQLPlaceholders

		return array(
			'count' => count( $tables ),
			'bytes' => (int) $bytes,
		);
	}
}
