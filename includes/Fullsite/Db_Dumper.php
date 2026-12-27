<?php
/**
 * Dumps the database in bounded chunks, in pure PHP.
 *
 * @package Transtrix
 */

namespace Transtrix\Fullsite;

use WP_Error;

defined( 'ABSPATH' ) || exit;

/**
 * No mysqldump, no shell_exec.
 *
 * Both are unavailable on most shared hosting and both are the kind of thing a
 * WordPress.org reviewer stops on. This walks tables with $wpdb instead: slower
 * on a very large site, never unavailable on a small one.
 *
 * Rows are read by primary key rather than by OFFSET, because OFFSET makes the
 * database count past every row it already skipped — the last page of a large
 * table costs as much as the whole table. Tables with no usable single-column
 * key fall back to OFFSET and that degradation is documented rather than hidden.
 *
 * @since 0.1.0
 */
class Db_Dumper {

	/**
	 * Rows read per query before the budget is consulted again.
	 */
	const CHUNK_ROWS = 500;

	/**
	 * Smallest chunk worth attempting before giving up on a row.
	 */
	const MIN_ROWS = 1;

	/**
	 * Roughly how much row data to accumulate before it becomes an entry.
	 */
	const PART_BYTES = 2097152;

	/**
	 * Prefix a restore gives the tables it is filling.
	 */
	const TMP_PREFIX = 'transtrix_tmp_';

	/**
	 * Suffix a restore gives the tables it replaced.
	 */
	const OLD_SUFFIX = '_transtrix_old';

	/**
	 * Whether a restore made this table, so it is no part of the site.
	 *
	 * @since 1.0.0
	 *
	 * @param string $table Table name.
	 * @return bool
	 */
	public static function is_own( string $table ): bool {
		return 0 === strpos( $table, self::TMP_PREFIX ) || substr( $table, -strlen( self::OLD_SUFFIX ) ) === self::OLD_SUFFIX;
	}

	/**
	 * Tables this site owns, in the order they should be dumped.
	 *
	 * Options and users go first so that the part of the dump most likely to be
	 * consistent is taken closest to the snapshot's start.
	 *
	 * @since 0.1.0
	 *
	 * @return array<int,string>
	 */
	public static function tables(): array {
		global $wpdb;

		$found = $wpdb->get_col( $wpdb->prepare( 'SHOW TABLES LIKE %s', $wpdb->esc_like( $wpdb->prefix ) . '%' ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL -- identifiers are validated plain names or the plugin's own; values are prepared.
		$found = self::without_other_installs( (array) $found );

		$first = array( $wpdb->options, $wpdb->users, $wpdb->usermeta );
		$rest  = array_values( array_diff( (array) $found, $first ) );

		$ordered = array_values( array_intersect( $first, (array) $found ) );

		/**
		 * Filter the tables a full-site dump covers.
		 *
		 * @param array<int,string> $tables Table names.
		 */
		$tables = (array) apply_filters( 'transtrix_fullsite_tables', array_merge( $ordered, $rest ) );

		$tables = array_intersect( $tables, (array) $found );

		return array_values(
			array_filter(
				$tables,
				static function ( $table ) {
					return is_string( $table ) && ! self::is_own( $table ) && 1 === preg_match( '/^[A-Za-z0-9_]{1,64}$/', $table );
				}
			)
		);
	}

	/**
	 * Drop tables that belong to another WordPress in the same database.
	 *
	 * A second install prefixed wp_shop_ matches LIKE 'wp_%' too. It shows
	 * itself by having its own options and posts tables; everything under its
	 * prefix is its, not this site's. Multisite subsites (wp_2_) are this
	 * network's own and stay.
	 *
	 * @since 0.1.0
	 *
	 * @param array<int,string> $tables Tables under this site's prefix.
	 * @return array<int,string>
	 */
	private static function without_other_installs( array $tables ): array {
		global $wpdb;

		$others = array();

		foreach ( $tables as $table ) {
			if ( 1 !== preg_match( '/^' . preg_quote( $wpdb->prefix, '/' ) . '(.+_)options$/', (string) $table, $found ) || ( is_multisite() && 1 === preg_match( '/^\d+_$/', $found[1] ) ) ) {
				continue;
			}

			if ( in_array( $wpdb->prefix . $found[1] . 'posts', $tables, true ) ) {
				$others[] = $wpdb->prefix . $found[1];
			}
		}

		return array_values(
			array_filter(
				$tables,
				static function ( $table ) use ( $others ) {
					foreach ( $others as $other ) {
						if ( 0 === strpos( (string) $table, $other ) ) {
							return false;
						}
					}

					return true;
				}
			)
		);
	}

	/**
	 * The columns a table is ordered by when it has to be paged by offset.
	 *
	 * Without an ORDER BY, MySQL may return the same row on two pages and
	 * never return another. The primary key (often composite, which is why
	 * this table is paged by offset at all) fixes the order; a table with no
	 * key at all is ordered by every column.
	 *
	 * @since 0.1.0
	 *
	 * @param string $table Table name.
	 * @return string Backticked column list.
	 */
	private static function offset_order( string $table ): string {
		global $wpdb;

		static $cache = array();

		if ( isset( $cache[ $table ] ) ) {
			return $cache[ $table ];
		}

		$safe    = str_replace( '`', '', $table );
		$columns = (array) $wpdb->get_col( 'SHOW KEYS FROM `' . $safe . '` WHERE Key_name = \'PRIMARY\'', 4 ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL, PluginCheck.Security.DirectDB.UnescapedDBParameter -- table name validated in tables().

		if ( array() === $columns ) {
			$columns = (array) $wpdb->get_col( 'SHOW COLUMNS FROM `' . $safe . '`' ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL, PluginCheck.Security.DirectDB.UnescapedDBParameter -- table name validated in tables().
		}

		$cache[ $table ] = implode(
			', ',
			array_map(
				static function ( $column ) {
					return '`' . str_replace( '`', '', (string) $column ) . '`';
				},
				$columns
			)
		);

		return $cache[ $table ];
	}

	/**
	 * The CREATE TABLE statement for a table.
	 *
	 * Just the one statement, with no DROP in front of it: $wpdb->query() runs
	 * a single statement, and the restorer issues its own drop against the
	 * temporary table it is about to build. Shipping two statements in one
	 * string makes a dump that only fails at restore time, which is the worst
	 * moment to find out.
	 *
	 * @since 0.1.0
	 *
	 * @param string $table Table name.
	 * @return string
	 */
	public static function schema( string $table ): string {
		global $wpdb;

		$row = $wpdb->get_row( 'SHOW CREATE TABLE `' . str_replace( '`', '', $table ) . '`', ARRAY_N ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL, PluginCheck.Security.DirectDB.UnescapedDBParameter -- table name comes from tables(), intersected with SHOW TABLES and validated as an identifier.

		if ( ! is_array( $row ) || ! isset( $row[1] ) ) {
			return '';
		}

		return (string) $row[1];
	}

	/**
	 * A single-column key this table can be paged by, if it has one.
	 *
	 * @since 0.1.0
	 *
	 * @param string $table Table name.
	 * @return string Empty when the table must be paged by offset.
	 */
	public static function cursor_column( string $table ): string {
		global $wpdb;

		$keys = $wpdb->get_results( 'SHOW KEYS FROM `' . str_replace( '`', '', $table ) . '` WHERE Key_name = \'PRIMARY\'', ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL, PluginCheck.Security.DirectDB.UnescapedDBParameter -- table name comes from tables(), intersected with SHOW TABLES and validated as an identifier.

		// A composite primary key gives no single column to page by. term_relationships
		// is the obvious one in core; several plugins add more.
		if ( ! is_array( $keys ) || 1 !== count( $keys ) ) {
			return '';
		}

		$column = (string) $keys[0]['Column_name'];
		$type   = (string) $wpdb->get_var( $wpdb->prepare( 'SHOW COLUMNS FROM %i LIKE %s', $table, $wpdb->esc_like( $column ) ), 1 ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery -- a query WordPress has no API for; the schema is read once per table.

		// The last key read is saved as text between steps, which raw bytes do not survive.
		return 1 === preg_match( '/binary|blob/i', $type ) ? '' : $column;
	}

	/**
	 * Roughly how many rows these tables hold, for progress only.
	 *
	 * MySQL's own statistics, in one query: COUNT(*) reads every row of every
	 * InnoDB table, which on a large site takes longer than a request has.
	 *
	 * @since 0.1.0
	 *
	 * @param array<int,string> $tables Table names.
	 * @return int
	 */
	public static function estimate_rows( array $tables ): int {
		global $wpdb;

		if ( array() === $tables ) {
			return 0;
		}

		$placeholders = implode( ',', array_fill( 0, count( $tables ), '%s' ) );

		// phpcs:disable WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL, WordPress.DB.PreparedSQLPlaceholders -- placeholders built from a count, values bound below.
		$rows = $wpdb->get_var(
			$wpdb->prepare(
				'SELECT SUM(table_rows) FROM information_schema.TABLES WHERE table_schema = DATABASE() AND table_name IN (' . $placeholders . ')',
				$tables
			)
		);
		// phpcs:enable WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL, WordPress.DB.PreparedSQLPlaceholders

		return max( 1, (int) $rows );
	}

	/**
	 * Read one chunk of rows and render it as INSERT statements.
	 *
	 * Rows come back as data, not as rendered INSERT statements. That matters
	 * for more than tidiness: a domain rewrite has to run per value, through
	 * Serialized_Replacer, and a value is only recognisably serialized while it
	 * is still a value. Rewriting a rendered INSERT means string-replacing
	 * inside escaped serialized data, which corrupts every serialized option it
	 * touches — the precise failure the replacer exists to prevent.
	 *
	 * @since 0.1.0
	 *
	 * @param string $table  Table name.
	 * @param string $column Cursor column, or empty for offset paging.
	 * @param mixed  $after  Last key seen, or the offset when paging by offset.
	 * @param int    $limit  Rows to read.
	 * @return array{rows:array<int,array<string,mixed>>,read:int,after:mixed}|WP_Error
	 */
	public static function chunk( string $table, string $column, $after, int $limit ) {
		global $wpdb;

		$safe = str_replace( '`', '', $table );

		if ( '' !== $column ) {
			$rows = $wpdb->get_results( // phpcs:ignore WordPress.DB.DirectDatabaseQuery, PluginCheck.Security.DirectDB.UnescapedDBParameter -- table name validated in tables().
				$wpdb->prepare(
					'SELECT * FROM `' . $safe . '` WHERE `' . str_replace( '`', '', $column ) . '` > %s ORDER BY `' . str_replace( '`', '', $column ) . '` ASC LIMIT %d', // phpcs:ignore WordPress.DB.PreparedSQL, PluginCheck.Security.DirectDB.UnescapedDBParameter -- table name validated in tables(), column read from SHOW KEYS.
					(string) $after,
					$limit
				),
				ARRAY_A
			);
		} else {
			$rows = $wpdb->get_results( // phpcs:ignore WordPress.DB.DirectDatabaseQuery, PluginCheck.Security.DirectDB.UnescapedDBParameter -- table name validated in tables().
				$wpdb->prepare( 'SELECT * FROM `' . $safe . '`' . ( '' === self::offset_order( $table ) ? '' : ' ORDER BY ' . self::offset_order( $table ) ) . ' LIMIT %d OFFSET %d', $limit, (int) $after ), // phpcs:ignore WordPress.DB.PreparedSQL, PluginCheck.Security.DirectDB.UnescapedDBParameter -- table name validated in tables(), columns read from SHOW KEYS / SHOW COLUMNS.
				ARRAY_A
			);
		}

		// No rows is also what a failed query looks like, and a backup that ends
		// a table there is missing the rest of it without saying so.
		if ( '' !== $wpdb->last_error ) {
			return self::unreadable( $table );
		}

		if ( ! is_array( $rows ) || array() === $rows ) {
			return array(
				'rows'  => array(),
				'read'  => 0,
				'after' => $after,
			);
		}

		$kept = array();
		$last = $after;

		foreach ( $rows as $row ) {
			if ( '' !== $column && isset( $row[ $column ] ) ) {
				$last = $row[ $column ];
			}

			if ( self::skip_row( $table, $row ) ) {
				continue;
			}

			$kept[] = $row;
		}

		if ( '' === $column ) {
			$last = (int) $after + count( $rows );
		}

		return array(
			'rows'  => $kept,
			'read'  => count( $rows ),
			'after' => $last,
		);
	}

	/**
	 * The error for a table that could not be read.
	 *
	 * @since 1.0.0
	 *
	 * @param string $table Table name.
	 * @return WP_Error
	 */
	public static function unreadable( string $table ): WP_Error {
		return new WP_Error(
			'transtrix_table_unreadable',
			sprintf(
				/* translators: %s: database table name. */
				__( 'The database table %s could not be read, so the export stopped. Ask your host to check that table, then export again.', 'transtrix' ),
				$table
			)
		);
	}

	/**
	 * Whether a row is one of the things that must not travel.
	 *
	 * @since 0.1.0
	 *
	 * @param string              $table Table name.
	 * @param array<string,mixed> $row   Row.
	 * @return bool
	 */
	private static function skip_row( string $table, array $row ): bool {
		global $wpdb;

		if ( $table === $wpdb->options && isset( $row['option_name'] ) ) {
			$name = (string) $row['option_name'];

			if ( 0 === strpos( $name, '_transient_' ) || 0 === strpos( $name, '_site_transient_' ) ) {
				return true;
			}

			// This plugin's own state names the secret package folder and every
			// stored package: a backup handed to someone must not lead to the rest.
			if ( 0 === strpos( $name, 'transtrix_' ) ) {
				return true;
			}

			/**
			 * Filter option names excluded from a full-site dump.
			 *
			 * Licence keys are the obvious case: copying one to a second site
			 * usually breaks it on both.
			 *
			 * @param array<int,string> $skip Option names.
			 */
			$skip = (array) apply_filters( 'transtrix_fullsite_skip_options', array() );

			if ( in_array( $name, $skip, true ) ) {
				return true;
			}
		}

		if ( $table === $wpdb->comments && isset( $row['comment_approved'] ) && 'spam' === $row['comment_approved'] ) {
			return true;
		}

		return false;
	}
}
