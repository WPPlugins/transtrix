<?php
/**
 * Restores a whole-site archive, a bounded step at a time.
 *
 * @package Transtrix
 */

namespace Transtrix\Fullsite;

use Transtrix\Contracts\Steppable;
use Transtrix\Package\Package_Reader;
use Transtrix\Package\Package_Store;
use Transtrix\Runner\Budget;
use Transtrix\Runner\Job_Store;
use Transtrix\Runner\Step_State;
use WP_Error;
use ZipArchive;

defined( 'ABSPATH' ) || exit;

/**
 * Half a restored database cannot be undone, so the design is about pushing the
 * moment of commitment as late as it will go.
 *
 * Tables load into temporary copies, files stage into a sibling directory, and
 * both are swapped at the very end — the tables in a single RENAME TABLE, which
 * MySQL performs atomically. Everything before that swap is cancellable and
 * costs nothing but time. Everything after it is not, and the UI says so rather
 * than offering a cancel button that would lie.
 *
 * @since 0.1.0
 */
class Full_Site_Restorer implements Steppable {

	/**
	 * Phases, in order. Only the swap is uncancellable.
	 */
	const PHASE_DATABASE = 'database';
	const PHASE_FILES    = 'files';
	const PHASE_SWAP     = 'swap';
	const PHASE_DONE     = 'complete';

	/**
	 * Prefix temporary tables take while they are being filled.
	 */
	const TMP_PREFIX = Db_Dumper::TMP_PREFIX;

	/**
	 * Rows per INSERT. Kept with BATCH_BYTES well under the 4MB
	 * max_allowed_packet older MySQL ships with.
	 */
	const BATCH_ROWS = 1000;

	/**
	 * Row data per INSERT, in bytes.
	 */
	const BATCH_BYTES = 1048576;

	/**
	 * Suffix a staged directory takes before the swap.
	 */
	const STAGE_SUFFIX = '-transtrix-new';

	/**
	 * Seconds of work between progress saves inside one step.
	 */
	const SAVE_EVERY = 3;

	/**
	 * The entry list's file name in the job's work folder.
	 */
	const ENTRY_LIST = 'entries.list';

	/**
	 * How a whole-site restore is undone.
	 *
	 * Not with Import\Restore_Point: that records the posts and terms one
	 * import created so they can be deleted again, and a restore that replaces
	 * every table has no such list — there is no "before" left to describe.
	 * What stands in for it is physical. Every table it replaces is renamed to
	 * <table>_transtrix_old rather than dropped, and every directory to
	 * <dir>-transtrix-old-<timestamp>. Recovery is renaming them back. The UI says
	 * exactly this instead of offering an undo button that would not work.
	 */

	/**
	 * The job this restorer is running.
	 *
	 * @var string
	 */
	private $job_id;

	/**
	 * Live directories, fixed when the restore was planned.
	 *
	 * Never looked up again mid-run: once the package's options table is in
	 * place, wp_upload_dir() answers with the source site's upload_path.
	 *
	 * @var array<string,string>
	 */
	private $dirs = array();

	/**
	 * The entry list, open for the length of one step.
	 *
	 * @var resource|null
	 */
	private $entry_list = null;

	/**
	 * Folders created and checked to sit inside their staging folder this step.
	 *
	 * The check resolves every path segment; once per folder rather than once
	 * per file is most of a restore's time on a site with 160,000 files.
	 *
	 * @var array<string,bool>
	 */
	private $checked_dirs = array();

	/**
	 * Build a restorer.
	 *
	 * @since 0.1.0
	 *
	 * @param string $job_id Job id. Progress is saved under it after every entry.
	 */
	public function __construct( string $job_id ) {
		$this->job_id = $job_id;
	}

	/**
	 * Stable id.
	 *
	 * @since 0.1.0
	 *
	 * @return string
	 */
	public function id(): string {
		return 'full-site-restore';
	}

	/**
	 * Check the destination, then decide what this restore covers.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $args package_id, layers, rewrite_to.
	 * @return array<string,mixed>|WP_Error
	 */
	public function plan( array $args ) {
		$package_id = isset( $args['package_id'] ) ? (string) $args['package_id'] : '';
		$path       = Package_Store::path( $package_id );

		if ( is_wp_error( $path ) ) {
			return $path;
		}

		$manifest = Package_Reader::peek( $path );

		if ( is_wp_error( $manifest ) ) {
			return $manifest;
		}

		if ( ! isset( $manifest['kind'] ) || 'full-site' !== $manifest['kind'] ) {
			return new WP_Error( 'transtrix_not_full_site', __( 'That is not a whole-site package.', 'transtrix' ) );
		}

		$requested = Layers::filter( isset( $args['layers'] ) ? (array) $args['layers'] : (array) $manifest['layers'] );
		$layers    = array_values( array_intersect( $requested, (array) $manifest['layers'] ) );

		if ( array() === $layers ) {
			return new WP_Error( 'transtrix_no_layers', __( 'None of the parts you chose are in this package.', 'transtrix' ) );
		}

		// WP_Filesystem cannot answer this without credentials that a REST
		// request does not have, and the answer decides whether two layers are
		// even offered.
		// A site that forbids file changes (DISALLOW_FILE_MODS) gets no new
		// plugin or theme code from a package either.
		if ( ! wp_is_file_mod_allowed( 'transtrix_restore' ) || ! is_writable( dirname( WP_PLUGIN_DIR ) ) || ! is_writable( dirname( get_theme_root() ) ) ) { // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_is_writable -- a report, not a write; WP_Filesystem needs credentials a REST request does not have.
			$layers = array_values( array_diff( $layers, array( Layers::THEMES, Layers::PLUGINS ) ) );
		}

		$findings = Environment_Guard::check( $manifest, self::space_needed( $manifest, $layers ) );

		if ( Environment_Guard::blocked( $findings ) ) {
			return new WP_Error( 'transtrix_environment_blocked', self::first_blocker( $findings ) );
		}

		$entries    = isset( $manifest['entries'] ) ? (array) $manifest['entries'] : array();
		$this->dirs = self::resolve_dirs();
		$names      = array_values(
			array_map(
				static function ( $entry ) {
					return (string) $entry['name'];
				},
				$entries
			)
		);

		$listed = $this->write_entry_list( $names );

		if ( is_wp_error( $listed ) ) {
			return $listed;
		}

		return array(
			'dirs'          => $this->dirs,
			'failed'        => 0,
			'phase'         => in_array( Layers::DATABASE, $layers, true ) ? self::PHASE_DATABASE : self::PHASE_FILES,
			'package_id'    => $package_id,
			'archive'       => $path,
			'layers'        => $layers,
			'entry'         => 0,
			'entry_offset'  => 0,
			'db_total'      => count(
				array_filter(
					$names,
					static function ( $name ) {
						return 0 === strpos( $name, 'db/' );
					}
				)
			),
			'source_prefix' => isset( $manifest['environment']['prefix'] ) ? (string) $manifest['environment']['prefix'] : '',
			'rewrites'      => self::rewrites(
				isset( $manifest['environment'] ) ? (array) $manifest['environment'] : array(),
				isset( $args['rewrite_to'] ) ? (string) $args['rewrite_to'] : home_url()
			),
			'tables'        => array(),
			'staged'        => array(),
			'findings'      => $findings,
			'total'         => count( $entries ),
			'done'          => 0,
		);
	}

	/**
	 * Do as much as the budget allows.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $cursor Cursor.
	 * @param Budget              $budget Budget.
	 * @return array<string,mixed>|WP_Error
	 */
	public function step( array $cursor, Budget $budget ) {
		$this->dirs = isset( $cursor['dirs'] ) && is_array( $cursor['dirs'] ) ? $cursor['dirs'] : self::resolve_dirs();

		$zip = new ZipArchive();

		if ( true !== $zip->open( (string) $cursor['archive'] ) ) {
			return new WP_Error( 'transtrix_package_not_zip', __( 'The package could not be opened. It may be damaged. Export it again.', 'transtrix' ) );
		}

		$cursor = $this->upgrade_cursor( $cursor );

		if ( is_wp_error( $cursor ) ) {
			$zip->close();

			return $cursor;
		}

		$list = $this->open_entry_list( (int) $cursor['entry_offset'] );

		if ( is_wp_error( $list ) ) {
			$zip->close();

			return $list;
		}

		$this->entry_list   = $list;
		$this->checked_dirs = array();

		$failures = array();
		$saved    = microtime( true );

		try {
			while ( ! $budget->spent() && self::PHASE_DONE !== $cursor['phase'] ) {
				$swapping = self::PHASE_SWAP === $cursor['phase'];

				if ( $swapping ) {
					$cursor = $this->swap( $cursor );
				} else {
					$cursor = $this->restore_entry( $cursor, $zip, $failures );
				}

				if ( is_wp_error( $cursor ) ) {
					return $cursor;
				}

				// A request killed part way through a step resumes from the last
				// save and replays at most SAVE_EVERY seconds of entries, which
				// is safe: rows are REPLACEd and file parts rewrite fixed offsets.
				// Saving after every entry rewrote the whole entry list each
				// time, quadratic in the file count.
				if ( $swapping || microtime( true ) - $saved >= self::SAVE_EVERY ) {
					Step_State::save( $this->job_id, $cursor );
					$saved = microtime( true );
				}
			}
		} finally {
			$zip->close();
			fclose( $this->entry_list ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fclose -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.
			$this->entry_list = null;
		}

		return array(
			'cursor'   => $cursor,
			'done'     => (int) $cursor['done'],
			'total'    => (int) $cursor['total'],
			'complete' => self::PHASE_DONE === $cursor['phase'],
			'failures' => $failures,
			'detail'   => self::phase_progress( $cursor ),
		);
	}

	/**
	 * Progress within the database and file phases, counted separately.
	 *
	 * A few hundred database parts take most of the time but are a sliver of
	 * the entry count, so one entry total would sit at 0% through them.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $cursor Cursor.
	 * @return array<string,int>
	 */
	private static function phase_progress( array $cursor ): array {
		$at       = (int) $cursor['entry'];
		$db_total = (int) ( $cursor['db_total'] ?? 0 );

		// The export writes every db/ part before any file.
		$db_done = min( $at, $db_total );

		$files_total = max( 0, (int) $cursor['total'] - $db_total );

		return array(
			'db_done'     => $db_done,
			'db_total'    => $db_total,
			'files_done'  => min( $files_total, max( 0, $at - $db_done ) ),
			'files_total' => $files_total,
		);
	}

	/**
	 * Report what was restored.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $cursor Cursor.
	 * @return array<string,mixed>
	 */
	public function finish( array $cursor ) {
		// The site now is what the package held; keeping 3 GB of it around
		// only fills the disk. By path: the store key may have changed. A
		// package this site exported is a backup, and stays for next time.
		if ( is_file( (string) $cursor['archive'] ) && ! Job_Store::exported( (string) $cursor['package_id'] ) ) {
			wp_delete_file( (string) $cursor['archive'] );
		}

		return array(
			'kind'   => 'full-site',
			'counts' => array(
				'entries' => (int) $cursor['done'],
				'tables'  => count( (array) $cursor['tables'] ),
			),
		);
	}

	/**
	 * Drop the temporary tables and staged directories.
	 *
	 * Safe to call at any point: a swap that did not get to the end is undone,
	 * and one that did leaves nothing here to drop.
	 *
	 * @since 0.1.0
	 * @since 1.0.0 Undoes a half-finished swap.
	 *
	 * @param array<string,mixed> $cursor Cursor.
	 * @return void
	 */
	public function cleanup( array $cursor ): void {
		global $wpdb;

		self::defer_foreign_keys();

		$this->dirs = isset( $cursor['dirs'] ) && is_array( $cursor['dirs'] ) ? $cursor['dirs'] : self::resolve_dirs();

		// It died between the folders and the tables: put the folders back.
		if ( ! empty( $cursor['aside'] ) && self::is_swap_unfinished( $cursor ) ) {
			$this->unswap_dirs( $cursor );
		}

		// Every temp table, not only the ones the cursor knows: a step that died
		// before saving may have created one, and it holds a copy of the users.
		$temps = (array) $wpdb->get_col( $wpdb->prepare( 'SHOW TABLES LIKE %s', $wpdb->esc_like( self::TMP_PREFIX . $wpdb->prefix ) . '%' ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery -- a query WordPress has no API for; nothing to cache.

		foreach ( array_unique( array_merge( $temps, array_values( (array) ( isset( $cursor['tables'] ) ? $cursor['tables'] : array() ) ) ) ) as $table ) {
			if ( ! self::valid_table( (string) $table ) || 0 !== strpos( (string) $table, self::TMP_PREFIX ) ) {
				continue;
			}

			$wpdb->query( $wpdb->prepare( 'DROP TABLE IF EXISTS %i', $table ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.DirectDatabaseQuery.SchemaChange -- a query WordPress has no API for; nothing to cache.
		}

		foreach ( array( 'uploads', 'themes', 'plugins' ) as $what ) {
			$stage = $this->stage_dir( $what );

			if ( '' !== $stage ) {
				$this->remove_tree( $stage );
			}
		}
	}

	/**
	 * Whether a restored table or folder is still waiting to go live.
	 *
	 * @since 1.0.0
	 *
	 * @param array<string,mixed> $cursor Cursor.
	 * @return bool
	 */
	private static function is_swap_unfinished( array $cursor ): bool {
		global $wpdb;

		foreach ( (array) ( $cursor['tables'] ?? array() ) as $temp ) {
			if ( null !== $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $wpdb->esc_like( (string) $temp ) ) ) ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery -- a query WordPress has no API for; nothing to cache.
				return true;
			}
		}

		return array() !== array_filter( (array) ( $cursor['staged'] ?? array() ), 'is_dir' );
	}

	/**
	 * A swap under way is finished or undone by the run itself, never cancelled.
	 *
	 * @since 0.1.0
	 *
	 * @return array<int,string>
	 */
	public function uncancellable_phases(): array {
		return array( self::PHASE_SWAP );
	}

	/**
	 * Restore one archive entry.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $cursor   Cursor.
	 * @param ZipArchive          $zip      Archive.
	 * @param array<int,mixed>    $failures Failures, by reference.
	 * @return array<string,mixed>
	 */
	private function restore_entry( array $cursor, ZipArchive $zip, array &$failures ): array {
		$line = null === $this->entry_list ? false : fgets( $this->entry_list );

		if ( false === $line ) {
			$cursor['phase'] = self::PHASE_SWAP;

			return $cursor;
		}

		$name = rtrim( $line, "\n" );

		$cursor['entry']        = (int) $cursor['entry'] + 1;
		$cursor['entry_offset'] = (int) ftell( $this->entry_list );
		$cursor['done']         = (int) $cursor['done'] + 1;

		if ( 'manifest.json' === $name ) {
			return $cursor;
		}

		// The export writes every db/ part before any file.
		if ( self::PHASE_DATABASE === $cursor['phase'] && 0 !== strpos( $name, 'db/' ) ) {
			$cursor['phase'] = self::PHASE_FILES;
		}

		if ( 0 === strpos( $name, 'db/' ) ) {
			if ( ! in_array( Layers::DATABASE, (array) $cursor['layers'], true ) ) {
				return $cursor;
			}

			$result = $this->restore_sql( $cursor, $zip, $name );
		} else {
			$result = $this->restore_file( $cursor, $zip, $name );
		}

		if ( is_wp_error( $result ) ) {
			$failures[] = array(
				'item'   => $name,
				'reason' => $result->get_error_message(),
			);

			// Counted, so the swap can refuse: half a database or a plugin with
			// a missing file put live is worse than not restoring at all.
			$cursor['failed'] = (int) ( $cursor['failed'] ?? 0 ) + 1;

			return $cursor;
		}

		return $result;
	}

	/**
	 * Write the package's entry names, one per line, to the job's work folder.
	 *
	 * They stay out of the cursor: a site with 160,000 files makes a 22 MB
	 * cursor, and the cursor is saved every few seconds.
	 *
	 * @since 0.1.0
	 *
	 * @param array<int,string> $names Entry names, in archive order.
	 * @return true|WP_Error
	 */
	private function write_entry_list( array $names ) {
		$work = Step_State::work_dir( $this->job_id );

		if ( is_wp_error( $work ) ) {
			return $work;
		}

		// A name with a line break could not round-trip; no export writes one.
		$names = array_filter(
			$names,
			static function ( $name ) {
				return false === strpbrk( $name, "\r\n" );
			}
		);

		$body = array() === $names ? '' : implode( "\n", $names ) . "\n";

		if ( false === file_put_contents( $work . self::ENTRY_LIST, $body ) ) { // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_file_put_contents -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.
			return new WP_Error( 'transtrix_entry_list_unwritable', __( 'The restore could not save its list of files. Check that the uploads folder is writable, then restore again.', 'transtrix' ) );
		}

		return true;
	}

	/**
	 * Open the entry list where the last step stopped.
	 *
	 * @since 0.1.0
	 *
	 * @param int $offset Byte offset.
	 * @return resource|WP_Error
	 */
	private function open_entry_list( int $offset ) {
		$work   = Step_State::work_dir( $this->job_id );
		$handle = is_wp_error( $work ) ? false : fopen( $work . self::ENTRY_LIST, 'rb' ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fopen -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.

		if ( false === $handle ) {
			return new WP_Error( 'transtrix_entry_list_unreadable', __( 'The restore lost its list of files. Start the restore again.', 'transtrix' ) );
		}

		fseek( $handle, $offset );

		return $handle;
	}

	/**
	 * Move a cursor saved before the entry list lived on disk.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $cursor Cursor.
	 * @return array<string,mixed>|WP_Error
	 */
	private function upgrade_cursor( array $cursor ) {
		if ( ! isset( $cursor['entries'] ) || ! is_array( $cursor['entries'] ) ) {
			return $cursor;
		}

		$names = array_map( 'strval', $cursor['entries'] );
		$done  = array_slice( $names, 0, (int) $cursor['entry'] );

		$listed = $this->write_entry_list( $names );

		if ( is_wp_error( $listed ) ) {
			return $listed;
		}

		$cursor['entry_offset'] = array() === $done ? 0 : strlen( implode( "\n", $done ) . "\n" );
		$cursor['db_total']     = count(
			array_filter(
				$names,
				static function ( $name ) {
					return 0 === strpos( $name, 'db/' );
				}
			)
		);

		unset( $cursor['entries'] );

		return $cursor;
	}

	/**
	 * Load one part of the dump into a temporary table.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $cursor Cursor.
	 * @param ZipArchive          $zip    Archive.
	 * @param string              $name   Entry name.
	 * @return array<string,mixed>|WP_Error
	 */
	private function restore_sql( array $cursor, ZipArchive $zip, string $name ) {
		global $wpdb;

		$raw = $zip->getFromName( $name );

		if ( false === $raw ) {
			return new WP_Error( 'transtrix_entry_unreadable', __( 'Part of the database could not be read from the package. The package may be damaged. Export it again.', 'transtrix' ) );
		}

		// Bounded: a few compressed kilobytes can claim gigabytes.
		$json = gzdecode( $raw, 128 * MB_IN_BYTES );

		if ( false === $json ) {
			return new WP_Error( 'transtrix_entry_corrupt', __( 'Part of the database could not be unpacked. The package may be damaged. Export it again.', 'transtrix' ) );
		}

		$payload = json_decode( $json, true );

		if ( ! is_array( $payload ) || ! isset( $payload['table'] ) ) {
			return new WP_Error( 'transtrix_entry_corrupt', __( 'Part of the database could not be read. The package may be damaged. Export it again.', 'transtrix' ) );
		}

		$live = $this->retarget_name( (string) $payload['table'], (string) $cursor['source_prefix'], $wpdb->prefix );
		$temp = self::TMP_PREFIX . self::fit( $live );

		// A package made after an earlier restore may carry what that moved aside.
		if ( Db_Dumper::is_own( $live ) ) {
			return $cursor;
		}

		if ( ! self::valid_table( (string) $payload['table'] ) || ! self::valid_table( $live ) || 0 !== strpos( $live, $wpdb->prefix ) ) {
			return new WP_Error( 'transtrix_table_name_invalid', __( 'A table name in the package is not valid.', 'transtrix' ) );
		}

		self::defer_foreign_keys();

		if ( ! empty( $payload['schema'] ) ) {
			$created = $this->create_temp_table( (string) $payload['schema'], (string) $payload['table'], $temp, (string) $cursor['source_prefix'] );

			if ( is_wp_error( $created ) ) {
				return $created;
			}

			$tables           = (array) $cursor['tables'];
			$tables[ $live ]  = $temp;
			$cursor['tables'] = $tables;
		}

		$rewrites = isset( $cursor['rewrites'] ) ? (array) $cursor['rewrites'] : array();

		// One commit per part, not per row: autocommit flushes the log on
		// every insert, which is what makes a large database crawl.
		$wpdb->query( 'START TRANSACTION' ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL -- identifiers are validated plain names or the plugin's own; values are prepared.

		$batch = array();
		$bytes = 0;

		foreach ( (array) $payload['rows'] as $row ) {
			if ( ! is_array( $row ) ) {
				continue;
			}

			$binary = array();

			foreach ( $row as $column => $value ) {
				if ( is_array( $value ) ) {
					$binary[ $column ] = (string) base64_decode( (string) ( $value['base64'] ?? '' ), true ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_decode -- how Full_Site_Exporter writes a value JSON cannot hold.
					$row[ $column ]    = '';
				}
			}

			if ( array() !== $rewrites ) {
				// Per value, never across the statement: only a value still
				// carries its serialized shape, and only Serialized_Replacer
				// can change one without making its recorded lengths lie.
				foreach ( $row as $column => $value ) {
					$row[ $column ] = Serialized_Replacer::replace_all( $value, $rewrites );
				}
			}

			$row = $this->retarget_row( $binary + $row, $live, (string) $cursor['source_prefix'] );

			$batch[] = $row;
			$bytes  += strlen( implode( '', array_map( 'strval', $row ) ) );

			if ( count( $batch ) >= self::BATCH_ROWS || $bytes >= self::BATCH_BYTES ) {
				if ( ! $this->insert_rows( $temp, $batch ) ) {
					return $this->row_failed( $live );
				}

				$batch = array();
				$bytes = 0;
			}
		}

		if ( array() !== $batch && ! $this->insert_rows( $temp, $batch ) ) {
			return $this->row_failed( $live );
		}

		$wpdb->query( 'COMMIT' ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL -- identifiers are validated plain names or the plugin's own; values are prepared.

		return $cursor;
	}

	/**
	 * Point prefixed names stored inside rows at this site's prefix.
	 *
	 * WordPress keys roles and capabilities by table prefix: wpstg0_user_roles,
	 * wpstg0_capabilities. Left alone, a site restored under another prefix has
	 * no roles and nobody can log in to wp-admin.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $row    Row.
	 * @param string              $live   Live table name.
	 * @param string              $source Source prefix.
	 * @return array<string,mixed>
	 */
	private function retarget_row( array $row, string $live, string $source ): array {
		global $wpdb;

		if ( '' === $source || $source === $wpdb->prefix ) {
			return $row;
		}

		$column = array(
			$wpdb->prefix . 'options'  => 'option_name',
			$wpdb->prefix . 'usermeta' => 'meta_key',
		);

		$key = isset( $column[ $live ] ) ? $column[ $live ] : '';

		// In options only the roles row is prefix-scoped. Others merely start
		// with the same letters (wp_page_for_privacy_policy under wp_).
		if ( 'option_name' === $key && isset( $row[ $key ] ) && $source . 'user_roles' !== $row[ $key ] ) {
			return $row;
		}

		if ( '' !== $key && isset( $row[ $key ] ) && 0 === strpos( (string) $row[ $key ], $source ) ) {
			$row[ $key ] = $wpdb->prefix . substr( (string) $row[ $key ], strlen( $source ) );
		}

		return $row;
	}

	/**
	 * This plugin's own options, read before the options table is replaced.
	 *
	 * History, the package store key and this job's own progress belong to
	 * this site, not to the package. Without carrying them over, a restore
	 * erases its own record and strands every stored package.
	 *
	 * @since 0.1.0
	 *
	 * @return array<int,array<string,string>>
	 */
	private function own_options(): array {
		global $wpdb;

		return (array) $wpdb->get_results( $wpdb->prepare( "SELECT option_name, option_value, autoload FROM {$wpdb->options} WHERE option_name LIKE %s", $wpdb->esc_like( 'transtrix_' ) . '%' ), ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery -- a query WordPress has no API for; nothing to cache.
	}

	/**
	 * Write this plugin's options into an options table, and keep it active there.
	 *
	 * @since 0.1.0
	 *
	 * @param array<int,array<string,string>> $own   Rows from own_options().
	 * @param string                          $table Options table: the restored
	 *                                               copy before the swap, or the live one.
	 * @return void
	 */
	private function put_own_options( array $own, string $table ): void {
		global $wpdb;

		foreach ( $own as $option ) {
			$wpdb->replace( $table, $option ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery -- a query WordPress has no API for; nothing to cache.
		}

		// The package's active plugin list does not know about this one. Stay
		// active: the restore is still running on it, and the user expects it
		// to be there when it finishes.
		$self   = plugin_basename( TRANSTRIX_FILE );
		$stored = $wpdb->get_var( $wpdb->prepare( 'SELECT option_value FROM %i WHERE option_name = %s', $table, 'active_plugins' ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery -- a query WordPress has no API for; nothing to cache.
		$active = is_string( $stored ) && is_serialized( $stored ) ? @unserialize( $stored, array( 'allowed_classes' => false ) ) : array(); // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged, WordPress.PHP.DiscouragedPHPFunctions.serialize_unserialize -- package data: no objects, and a damaged value falls back to an empty list.
		$active = is_array( $active ) ? $active : array();

		if ( ! in_array( $self, $active, true ) ) {
			$active[] = $self;

			$value = maybe_serialize( array_values( $active ) );

			if ( null === $stored ) {
				$wpdb->insert( // phpcs:ignore WordPress.DB.DirectDatabaseQuery -- a query WordPress has no API for; nothing to cache.
					$table,
					array(
						'option_name'  => 'active_plugins',
						'option_value' => $value,
						'autoload'     => 'on',
					)
				);
			} else {
				$wpdb->update( $table, array( 'option_value' => $value ), array( 'option_name' => 'active_plugins' ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery -- a query WordPress has no API for; nothing to cache.
			}
		}
	}

	/**
	 * Write rows in one multi-row INSERT.
	 *
	 * One statement per row is what made a large database take hours: a
	 * round trip and a parse for each of tens of thousands of rows a part.
	 *
	 * @since 0.1.0
	 *
	 * @param string                         $table Validated table name.
	 * @param array<int,array<string,mixed>> $rows  Rows sharing one column set.
	 * @return bool
	 */
	private function insert_rows( string $table, array $rows ): bool {
		global $wpdb;

		$columns = array_keys( $rows[0] );
		$values  = array();

		foreach ( $rows as $row ) {
			$cells = array();

			foreach ( $columns as $column ) {
				$value   = isset( $row[ $column ] ) ? $row[ $column ] : null;
				$cells[] = null === $value ? 'NULL' : "'" . $wpdb->_real_escape( (string) $value ) . "'";
			}

			$values[] = '(' . implode( ',', $cells ) . ')';
		}

		$names = array_map(
			static function ( $column ) {
				return '`' . str_replace( '`', '``', (string) $column ) . '`';
			},
			$columns
		);

		// REPLACE, not INSERT: a part replayed after a crash between its commit
		// and the saved progress writes the same rows again instead of failing.
		$sql = $wpdb->remove_placeholder_escape( 'REPLACE INTO `' . $table . '` (' . implode( ',', $names ) . ') VALUES ' . implode( ',', $values ) );

		// The rows were a working database; re-scanning a megabyte of them
		// for invalid text costs more than the insert and changes nothing.
		$wpdb->check_current_query = false;

		return false !== $wpdb->query( $sql ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL, PluginCheck.Security.DirectDB.UnescapedDBParameter -- identifiers validated by valid_table(), every value escaped above; prepare() cannot bind NULL.
	}

	/**
	 * Roll back the part and name the table that refused a row.
	 *
	 * @since 0.1.0
	 *
	 * @param string $live Live table name.
	 * @return WP_Error
	 */
	private function row_failed( string $live ): WP_Error {
		global $wpdb;

		$wpdb->query( 'ROLLBACK' ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL -- identifiers are validated plain names or the plugin's own; values are prepared.

		return new WP_Error(
			'transtrix_row_failed',
			sprintf(
				/* translators: %s: table name. */
				__( 'A row could not be written to %s.', 'transtrix' ),
				$live
			)
		);
	}

	/**
	 * Create the temporary table this part loads into.
	 *
	 * @since 0.1.0
	 *
	 * @param string $schema Source CREATE TABLE statement.
	 * @param string $source Source table name.
	 * @param string $temp          Temporary table name.
	 * @param string $source_prefix Source site's table prefix.
	 * @return true|WP_Error
	 */
	private function create_temp_table( string $schema, string $source, string $temp, string $source_prefix ) {
		global $wpdb;

		if ( false !== strpos( $schema, ';' ) || ! preg_match( '/^CREATE TABLE `' . preg_quote( $source, '/' ) . '`/', $schema ) || ! self::plain_schema( $schema ) ) {
			return new WP_Error( 'transtrix_schema_unexpected', __( 'Part of the database could not be read. The package may be damaged. Export it again.', 'transtrix' ) );
		}

		$create = preg_replace(
			'/^CREATE TABLE `' . preg_quote( $source, '/' ) . '`/',
			'CREATE TABLE `' . str_replace( '`', '', $temp ) . '`',
			$schema,
			1
		);

		$create = self::anonymise_constraints( (string) $create );
		$create = $this->retarget_references( $create, $source_prefix );

		$wpdb->query( 'DROP TABLE IF EXISTS `' . str_replace( '`', '', $temp ) . '`' ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL, PluginCheck.Security.DirectDB.UnescapedDBParameter -- identifier validated by valid_table().

		if ( false !== $wpdb->query( (string) $create ) ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL, PluginCheck.Security.DirectDB.UnescapedDBParameter -- single statement, anchored to the validated source table name.
			return true;
		}

		// A MySQL 8 or MariaDB 11 collation this server does not know. Fall back
		// to the best utf8mb4 collation it does, the one WordPress itself picks.
		$collation = $wpdb->has_cap( 'utf8mb4_520' ) ? 'utf8mb4_unicode_520_ci' : 'utf8mb4_unicode_ci';
		$fallback  = (string) preg_replace( '/\butf8mb4_(?:0900|uca1400)_\w+/i', $collation, $create );

		if ( $fallback !== $create && false !== $wpdb->query( $fallback ) ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL, PluginCheck.Security.DirectDB.UnescapedDBParameter -- the statement above with only its collation names changed.
			return true;
		}

		return new WP_Error( 'transtrix_table_create_failed', __( 'A table from the package could not be created on this database server.', 'transtrix' ) );
	}

	/**
	 * Whether a CREATE TABLE statement only defines a table.
	 *
	 * The statement comes from the package. Outside quoted names and strings
	 * it may not copy from elsewhere (SELECT, LIKE), reach the filesystem or
	 * a remote server (DIRECTORY, CONNECTION), or pick an unusual engine.
	 *
	 * @since 0.1.0
	 *
	 * @param string $schema CREATE TABLE statement.
	 * @return bool
	 */
	private static function plain_schema( string $schema ): bool {
		$bare = (string) preg_replace( array( '/`(?:[^`]|``)*`/', "/'(?:[^'\\\\]|\\\\.|'')*'/s" ), array( '``', "''" ), $schema );

		if ( 1 === preg_match( '/\b(SELECT|UNION|LIKE|DIRECTORY|CONNECTION|TABLESPACE)\b/i', $bare ) ) {
			return false;
		}

		preg_match_all( '/\bENGINE\s*=?\s*(\w+)/i', $bare, $engines );

		return array() === array_diff( array_map( 'strtolower', $engines[1] ), array( 'innodb', 'myisam', 'aria' ) );
	}

	/**
	 * Whether a table name is a plain identifier.
	 *
	 * @since 0.1.0
	 *
	 * @param string $name Table name.
	 * @return bool
	 */
	private static function valid_table( string $name ): bool {
		return 1 === preg_match( '/^[A-Za-z0-9_]{1,64}$/', $name );
	}

	/**
	 * A table name short enough to carry TMP_PREFIX or OLD_SUFFIX.
	 *
	 * MySQL allows 64 characters. A longer result keeps its start, which is what
	 * cleanup() looks for, and a hash in place of the rest.
	 *
	 * @since 1.0.0
	 *
	 * @param string $name Table name.
	 * @return string
	 */
	private static function fit( string $name ): string {
		$room = 64 - max( strlen( self::TMP_PREFIX ), strlen( Db_Dumper::OLD_SUFFIX ) );

		return strlen( $name ) <= $room ? $name : substr( $name, 0, $room - 9 ) . '_' . substr( md5( $name ), 0, 8 );
	}

	/**
	 * Drop the names from a CREATE TABLE's constraints.
	 *
	 * A table is restored under a temporary name and swapped in at the end, so
	 * for a moment the original and the copy both exist. A constraint name is
	 * unique across the whole schema rather than per table, so a copy that
	 * keeps `wp_wbca_user_department_ibfk_1` collides with the original and the
	 * table is never created at all. Removing the name leaves the constraint
	 * itself intact and lets MySQL generate a fresh one.
	 *
	 * @since 0.1.0
	 *
	 * @param string $create A CREATE TABLE statement.
	 * @return string The statement with anonymous constraints.
	 */
	private static function anonymise_constraints( string $create ): string {
		return (string) preg_replace( '/\bCONSTRAINT\s+`[^`]+`\s+/i', '', $create );
	}

	/**
	 * Point a CREATE TABLE's foreign keys at the other temporary tables.
	 *
	 * MySQL carries a foreign key along when the table it references is
	 * renamed. Left pointing at the live name, every key would follow the old
	 * table into <table>_transtrix_old at the swap, and the restored site would stay
	 * bound to the tables it was meant to replace. Pointing at the temporary
	 * name instead means the key follows the restored table into place. It
	 * also maps the source prefix onto this site's.
	 *
	 * @since 0.1.0
	 *
	 * @param string $create        A CREATE TABLE statement.
	 * @param string $source_prefix Source site's table prefix.
	 * @return string
	 */
	private function retarget_references( string $create, string $source_prefix ): string {
		global $wpdb;

		return (string) preg_replace_callback(
			'/\bREFERENCES\s+`([^`]+)`/i',
			function ( array $found ) use ( $source_prefix, $wpdb ): string {
				if ( '' !== $source_prefix && 0 !== strpos( $found[1], $source_prefix ) ) {
					return $found[0];
				}

				$temp = self::TMP_PREFIX . self::fit( $this->retarget_name( $found[1], $source_prefix, $wpdb->prefix ) );

				return self::valid_table( $temp ) ? 'REFERENCES `' . $temp . '`' : $found[0];
			},
			$create
		);
	}

	/**
	 * Stop MySQL enforcing foreign keys for this connection.
	 *
	 * Tables arrive one part at a time, so a table whose foreign key points at
	 * one that has not been restored yet would fail to create, and its rows
	 * would fail to insert. The archive is internally consistent — it was a
	 * working database — so the checks are what is wrong here, not the data.
	 * Each step runs in its own request, so this is set per step rather than
	 * once for the whole restore.
	 *
	 * @since 0.1.0
	 *
	 * @return void
	 */
	private static function defer_foreign_keys(): void {
		global $wpdb;

		$wpdb->query( 'SET SESSION foreign_key_checks = 0' ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL -- identifiers are validated plain names or the plugin's own; values are prepared.
	}

	/**
	 * Write one file entry into its staging directory.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $cursor Cursor.
	 * @param ZipArchive          $zip    Archive.
	 * @param string              $name   Entry name.
	 * @return array<string,mixed>|WP_Error
	 */
	private function restore_file( array $cursor, ZipArchive $zip, string $name ) {
		$target = $this->target_for( $name, $cursor );

		if ( '' === $target ) {
			return $cursor;
		}

		$folder = dirname( $target );

		if ( ! isset( $this->checked_dirs[ $folder ] ) ) {
			if ( ! wp_mkdir_p( $folder ) ) {
				return new WP_Error( 'transtrix_target_unwritable', __( 'A folder could not be created on this site. Check that the uploads, themes and plugins folders are writable.', 'transtrix' ) );
			}

			$stage = realpath( $this->stage_dir( $this->stage_key( $name ) ) );
			$dir   = realpath( $folder );

			if ( false === $stage || false === $dir || 0 !== strpos( trailingslashit( $dir ), trailingslashit( $stage ) ) ) {
				return new WP_Error( 'transtrix_target_outside', __( 'The package contains an unsafe file path, so it was not restored.', 'transtrix' ) );
			}

			$this->checked_dirs[ $folder ] = true;
		}

		$stream = $zip->getStream( $name );

		if ( ! is_resource( $stream ) ) {
			return new WP_Error( 'transtrix_entry_unreadable', __( 'A file could not be read from the package.', 'transtrix' ) );
		}

		$stat = $zip->statName( $name );

		// Parts of a split file go to the same destination at a fixed offset
		// each, so a part written again after a crash overwrites itself rather
		// than appending a second copy.
		$part = preg_match( '/' . preg_quote( File_Archiver::PART_SUFFIX, '/' ) . '(\d{4})$/', $name, $found ) ? (int) $found[1] : 0;
		$at   = $part * File_Archiver::PART_BYTES;

		clearstatcache( true, $target );

		if ( $part > 0 && ( ! file_exists( $target ) || filesize( $target ) < $at ) ) {
			fclose( $stream ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fclose -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.

			return new WP_Error( 'transtrix_part_missing', __( 'Part of a large file is missing from the package. The package may be damaged. Export it again.', 'transtrix' ) );
		}

		// phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fopen -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.
		$out = fopen( $target, $part > 0 ? 'cb' : 'wb' );

		if ( false === $out ) {
			fclose( $stream ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fclose -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.

			return new WP_Error( 'transtrix_target_unwritable', __( 'A file could not be saved on this site. Check that the uploads, themes and plugins folders are writable and the server has free space.', 'transtrix' ) );
		}

		if ( $part > 0 ) {
			ftruncate( $out, $at );
			fseek( $out, $at );
		}

		$copied = stream_copy_to_stream( $stream, $out );
		$closed = fclose( $out ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fclose -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.
		fclose( $stream ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fclose -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.

		// A full disk shows up here, as a short copy, not as an error.
		if ( ! $closed || false === $copied || ! is_array( $stat ) || (int) $copied !== (int) $stat['size'] ) {
			return new WP_Error( 'transtrix_target_short', __( 'A file could not be saved in full. Check that the server has free disk space.', 'transtrix' ) );
		}

		$what = $this->stage_key( $name );

		if ( '' !== $what ) {
			$staged           = (array) $cursor['staged'];
			$staged[ $what ]  = $this->stage_dir( $what );
			$cursor['staged'] = $staged;
		}

		return $cursor;
	}

	/**
	 * Where an entry lands, and whether it lands at all.
	 *
	 * @since 0.1.0
	 *
	 * @param string              $name   Entry name.
	 * @param array<string,mixed> $cursor Cursor.
	 * @return string Empty when this entry is not being restored.
	 */
	private function target_for( string $name, array $cursor ): string {
		$base = preg_replace( '/' . preg_quote( \Transtrix\Fullsite\File_Archiver::PART_SUFFIX, '/' ) . '\d{4}$/', '', $name );
		$base = is_string( $base ) ? $base : $name;

		$layers = (array) $cursor['layers'];

		$map = array(
			'files/uploads/' => array( Layers::UPLOADS, $this->stage_dir( 'uploads' ) ),
			'files/themes/'  => array( Layers::THEMES, $this->stage_dir( 'themes' ) ),
			'files/plugins/' => array( Layers::PLUGINS, $this->stage_dir( 'plugins' ) ),
		);

		foreach ( $map as $prefix => $config ) {
			if ( 0 !== strpos( $base, $prefix ) ) {
				continue;
			}

			if ( ! in_array( $config[0], $layers, true ) || '' === $config[1] ) {
				return '';
			}

			$relative = (string) substr( $base, strlen( $prefix ) );

			if ( '' === $relative || '/' === $relative[0] || false !== strpbrk( $relative, "\\\0" ) || preg_match( '#(^|/)\.\.(/|$)#', $relative ) || preg_match( '/^[A-Za-z]:/', $relative ) ) {
				return '';
			}

			// A site that forbids file changes gets no executable code through
			// uploads either: only file types WordPress accepts as media.
			if ( Layers::UPLOADS === $config[0] && ! wp_is_file_mod_allowed( 'transtrix_restore' ) && ! wp_check_filetype( $relative )['ext'] ) {
				return '';
			}

			// This plugin is running from the directory it would be restoring.
			// Overwriting itself part way through a step is the one file that
			// can take the whole run down with it.
			if ( Layers::PLUGINS === $config[0] && 0 === strpos( $relative, dirname( plugin_basename( TRANSTRIX_FILE ) ) . '/' ) ) {
				return '';
			}

			return trailingslashit( $config[1] ) . $relative;
		}

		return '';
	}

	/**
	 * Which live directory an entry belongs to.
	 *
	 * @since 0.1.0
	 *
	 * @param string $name Entry name.
	 * @return string uploads, themes, plugins, or empty.
	 */
	private function stage_key( string $name ): string {
		foreach ( array( 'uploads', 'themes', 'plugins' ) as $what ) {
			if ( 0 === strpos( $name, 'files/' . $what . '/' ) ) {
				return $what;
			}
		}

		return '';
	}

	/**
	 * A staging directory beside the real one.
	 *
	 * @since 0.1.0
	 *
	 * @param string $what uploads, themes or plugins.
	 * @return string
	 */
	private function stage_dir( string $what ): string {
		$live = $this->live_dir( $what );

		return '' === $live ? '' : $live . self::STAGE_SUFFIX;
	}

	/**
	 * The live directory a layer replaces.
	 *
	 * @since 0.1.0
	 *
	 * @param string $what uploads, themes or plugins.
	 * @return string
	 */
	private function live_dir( string $what ): string {
		return isset( $this->dirs[ $what ] ) ? (string) $this->dirs[ $what ] : '';
	}

	/**
	 * This site's live directories, as they are before anything is restored.
	 *
	 * @since 0.1.0
	 *
	 * @return array<string,string>
	 */
	private static function resolve_dirs(): array {
		$uploads = wp_upload_dir();

		return array(
			'uploads' => empty( $uploads['error'] ) ? untrailingslashit( $uploads['basedir'] ) : '',
			'themes'  => untrailingslashit( get_theme_root() ),
			'plugins' => untrailingslashit( WP_PLUGIN_DIR ),
		);
	}

	/**
	 * Disk a restore of this package needs while the old site still exists.
	 *
	 * Files are stored uncompressed, so their size is what staging takes. The
	 * database travels gzipped and is several times larger as tables.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $manifest Manifest.
	 * @param array<int,string>   $layers   Layers being restored.
	 * @return int Bytes.
	 */
	private static function space_needed( array $manifest, array $layers ): int {
		$bytes  = 0;
		$prefix = array(
			Layers::DATABASE => 'db/',
			Layers::UPLOADS  => 'files/uploads/',
			Layers::THEMES   => 'files/themes/',
			Layers::PLUGINS  => 'files/plugins/',
		);

		foreach ( isset( $manifest['entries'] ) ? (array) $manifest['entries'] : array() as $entry ) {
			$name = (string) ( $entry['name'] ?? '' );
			$size = isset( $entry['size'] ) ? (int) $entry['size'] : 0;

			foreach ( $layers as $layer ) {
				if ( isset( $prefix[ $layer ] ) && 0 === strpos( $name, $prefix[ $layer ] ) ) {
					$bytes += Layers::DATABASE === $layer ? $size * 5 : $size;
				}
			}
		}

		return $bytes;
	}

	/**
	 * Swap every temporary table and staged directory into place.
	 *
	 * The tables go in one statement because MySQL makes a multi-table RENAME
	 * atomic: either every table is the new one or every table is the old one,
	 * and no request in between sees a half-restored site. The directories go
	 * first, because they can be moved back and a renamed database should not
	 * have to be: when either part fails, the site is as it was.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $cursor Cursor.
	 * @return array<string,mixed>|WP_Error
	 */
	private function swap( array $cursor ) {
		global $wpdb;

		if ( (int) ( $cursor['failed'] ?? 0 ) > 0 ) {
			return new WP_Error(
				'transtrix_restore_incomplete',
				sprintf(
					/* translators: %d: number of parts that failed. */
					_n(
						'%d part of the package could not be restored, so your site was not changed. The reason is listed with the restore.',
						'%d parts of the package could not be restored, so your site was not changed. The reasons are listed with the restore.',
						(int) $cursor['failed'],
						'transtrix'
					),
					(int) $cursor['failed']
				)
			);
		}

		self::defer_foreign_keys();

		$tables = (array) $cursor['tables'];

		// RENAME TABLE is atomic, so the temp tables are either all still there
		// (not swapped yet) or all gone (swapped by a request that died before
		// saving). In the second case the _transtrix_old tables are the site's
		// only copy of what it was, and must not be dropped by a retry.
		$pending = array();

		foreach ( $tables as $live => $temp ) {
			if ( self::valid_table( (string) $temp ) && $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $wpdb->esc_like( (string) $temp ) ) ) ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery -- a query WordPress has no API for; nothing to cache.
				$pending[ $live ] = $temp;
			}
		}

		if ( array() !== $pending && count( $pending ) !== count( $tables ) ) {
			return new WP_Error( 'transtrix_swap_partial', __( 'Some restored tables are missing, so the restore stopped before replacing anything. Restore the package again.', 'transtrix' ) );
		}

		$tables = $pending;

		foreach ( $tables as $live => $temp ) {
			if ( ! self::valid_table( (string) $live ) || 0 !== strpos( (string) $live, $wpdb->prefix ) ) {
				return new WP_Error( 'transtrix_table_name_invalid', __( 'A table name in the package is not valid.', 'transtrix' ) );
			}
		}

		$cursor = $this->swap_dirs( $cursor );

		if ( is_wp_error( $cursor ) ) {
			return $cursor;
		}

		if ( array() !== $tables ) {
			$pairs = array();

			foreach ( $tables as $live => $temp ) {
				$live = (string) $live;
				$temp = (string) $temp;
				$old  = self::fit( $live ) . Db_Dumper::OLD_SUFFIX;

				$wpdb->query( 'DROP TABLE IF EXISTS `' . $old . '`' ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL, PluginCheck.Security.DirectDB.UnescapedDBParameter -- identifier validated by valid_table().

				$exists = $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $wpdb->esc_like( $live ) ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL -- identifiers are validated plain names or the plugin's own; values are prepared.

				if ( $exists ) {
					$pairs[] = '`' . $live . '` TO `' . $old . '`';
				}

				$pairs[] = '`' . $temp . '` TO `' . $live . '`';
			}

			$own = $this->own_options();

			// Into the restored options table before it goes live, not after:
			// the rename is atomic, so this site's own state (History, the
			// package folder, this run's progress) is in place the moment the
			// table is. Written afterwards, a request dying in between lost it.
			$options = isset( $tables[ $wpdb->options ] ) ? (string) $tables[ $wpdb->options ] : '';

			if ( '' !== $options ) {
				$this->put_own_options( $own, $options );
			}

			if ( array() !== $pairs ) {
				$renamed = $wpdb->query( 'RENAME TABLE ' . implode( ', ', $pairs ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL, PluginCheck.Security.DirectDB.UnescapedDBParameter -- identifiers validated by valid_table().

				if ( false === $renamed ) {
					$this->unswap_dirs( $cursor );

					return new WP_Error( 'transtrix_swap_failed', __( 'The restored tables could not be put into place. Nothing was changed.', 'transtrix' ) );
				}
			}

			// A package without an options table leaves the live one in place.
			if ( '' === $options ) {
				$this->put_own_options( $own, $wpdb->options );
			}

			wp_cache_flush();
			Step_State::save( $this->job_id, $cursor );
		}

		foreach ( (array) ( $cursor['aside'] ?? array() ) as $aside ) {
			if ( is_dir( $aside ) ) {
				\Transtrix\Package\Package_Store::guard( trailingslashit( $aside ) );
			}
		}

		$cursor['phase'] = self::PHASE_DONE;

		return $cursor;
	}

	/**
	 * Move every staged directory into place, or none of them.
	 *
	 * The old directory is moved aside rather than deleted, so a restore that
	 * turns out to be the wrong archive is still recoverable by hand for as long
	 * as the site owner leaves it there. Its name is unguessable: it may hold the
	 * very plugin code the restore was run to get rid of. It is saved before
	 * anything moves, so a run that died half way still knows where the old
	 * files are.
	 *
	 * @since 1.0.0
	 *
	 * @param array<string,mixed> $cursor Cursor.
	 * @return array<string,mixed>|WP_Error
	 */
	private function swap_dirs( array $cursor ) {
		if ( ! isset( $cursor['aside'] ) ) {
			$cursor['aside'] = array();

			foreach ( array_keys( (array) $cursor['staged'] ) as $what ) {
				$live = $this->live_dir( (string) $what );

				if ( '' !== $live ) {
					$cursor['aside'][ $what ] = $live . '-transtrix-old-' . gmdate( 'Ymd' ) . '-' . wp_generate_password( 12, false, false );
				}
			}

			Step_State::save( $this->job_id, $cursor );
		}

		foreach ( $cursor['aside'] as $what => $aside ) {
			$live   = $this->live_dir( (string) $what );
			$staged = (string) $cursor['staged'][ $what ];

			if ( is_dir( $staged ) && ( ( is_dir( $live ) && ! rename( $live, $aside ) ) || ! rename( $staged, $live ) ) ) { // phpcs:ignore WordPress.WP.AlternativeFunctions.rename_rename -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.
				$this->unswap_dirs( $cursor );

				return new WP_Error( 'transtrix_swap_failed', __( 'The restored files could not be put into place, so your site was not changed. Check that the uploads, themes and plugins folders are writable, then restore again.', 'transtrix' ) );
			}

			$this->move_kept( (string) $what, $aside, $live );
		}

		return $cursor;
	}

	/**
	 * Put the directories swap_dirs() moved back where they were.
	 *
	 * @since 1.0.0
	 *
	 * @param array<string,mixed> $cursor Cursor.
	 * @return void
	 */
	private function unswap_dirs( array $cursor ): void {
		foreach ( (array) ( $cursor['aside'] ?? array() ) as $what => $aside ) {
			$live = $this->live_dir( (string) $what );

			if ( ! is_dir( $aside ) ) {
				continue;
			}

			if ( is_dir( $live ) ) {
				$this->move_kept( (string) $what, $live, $aside );
				rename( $live, (string) $cursor['staged'][ $what ] ); // phpcs:ignore WordPress.WP.AlternativeFunctions.rename_rename -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.
			}

			rename( $aside, $live ); // phpcs:ignore WordPress.WP.AlternativeFunctions.rename_rename -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.
		}
	}

	/**
	 * Move what belongs to this site, not the package, between two directories.
	 *
	 * The package store is never archived and this plugin is never restored
	 * over. Left behind, a restore strands every stored package and removes the
	 * plugin running it.
	 *
	 * @since 1.0.0
	 *
	 * @param string $what uploads, themes or plugins.
	 * @param string $from Directory it is in.
	 * @param string $to   Directory it goes to.
	 * @return void
	 */
	private function move_kept( string $what, string $from, string $to ): void {
		$keep = array(
			'uploads' => '/' . \Transtrix\Package\Package_Store::DIRNAME,
			'plugins' => '/' . dirname( plugin_basename( TRANSTRIX_FILE ) ),
		);

		if ( isset( $keep[ $what ] ) && file_exists( $from . $keep[ $what ] ) && ! file_exists( $to . $keep[ $what ] ) ) {
			rename( $from . $keep[ $what ], $to . $keep[ $what ] ); // phpcs:ignore WordPress.WP.AlternativeFunctions.rename_rename -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.
		}
	}

	/**
	 * Every address the source answered to, mapped to this site's.
	 *
	 * Home_url() alone is not enough: WP_HOME can pin it while the tables still
	 * hold the address the site was built on, and those stored links are the
	 * ones that break. Both schemes are mapped so an http source does not leave
	 * mixed content, which browsers block, on an https destination.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $environment Source environment from the manifest.
	 * @param string              $home        This site's address.
	 * @return array<string,string> Old address => new, for Serialized_Replacer::replace_all().
	 */
	private static function rewrites( array $environment, string $home ): array {
		$home  = untrailingslashit( $home );
		$map   = array();
		$bare  = static function ( string $key ) use ( $environment ): string {
			$url = isset( $environment[ $key ] ) ? untrailingslashit( (string) $environment[ $key ] ) : '';

			return (string) preg_replace( '#^https?:#i', '', $url );
		};
		$roots = array( $bare( 'home_url' ), $bare( 'db_home' ) );

		foreach ( array( 'home_url', 'db_home', 'site_url', 'db_site' ) as $key ) {
			$from = $bare( $key );

			if ( '' === $from || isset( $map[ 'http:' . $from ] ) ) {
				continue;
			}

			// An install in a subdirectory of its home keeps that subdirectory.
			// This site's own site_url() is no guide: on a site an earlier
			// restore broke, it is the old address.
			$to = $home;

			foreach ( $roots as $root ) {
				if ( '' !== $root && 0 === strpos( $from, $root . '/' ) ) {
					$to = $home . substr( $from, strlen( $root ) );
					break;
				}
			}

			$map[ 'http:' . $from ]  = $to;
			$map[ 'https:' . $from ] = $to;
		}

		return $map;
	}

	/**
	 * A source table's name on this site.
	 *
	 * @since 0.1.0
	 *
	 * @param string $table         Source table name.
	 * @param string $source_prefix Source prefix.
	 * @param string $target_prefix This site's prefix.
	 * @return string
	 */
	private function retarget_name( string $table, string $source_prefix, string $target_prefix ): string {
		if ( '' !== $source_prefix && 0 === strpos( $table, $source_prefix ) ) {
			return $target_prefix . substr( $table, strlen( $source_prefix ) );
		}

		return $table;
	}

	/**
	 * The first blocking finding's message.
	 *
	 * @since 0.1.0
	 *
	 * @param array<int,array<string,string>> $findings Findings.
	 * @return string
	 */
	private static function first_blocker( array $findings ): string {
		foreach ( $findings as $finding ) {
			if ( 'blocker' === $finding['level'] ) {
				return $finding['message'];
			}
		}

		return __( 'This package cannot be restored here.', 'transtrix' );
	}

	/**
	 * Remove a directory tree.
	 *
	 * @since 0.1.0
	 *
	 * @param string $dir Directory.
	 * @return void
	 */
	private function remove_tree( string $dir ): void {
		if ( ! is_dir( $dir ) ) {
			return;
		}

		$items = new \RecursiveIteratorIterator(
			new \RecursiveDirectoryIterator( $dir, \FilesystemIterator::SKIP_DOTS ),
			\RecursiveIteratorIterator::CHILD_FIRST
		);

		foreach ( $items as $item ) {
			if ( $item->isDir() ) {
				@rmdir( $item->getPathname() ); // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged, WordPress.WP.AlternativeFunctions.file_system_operations_rmdir -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.
			} else {
				wp_delete_file( $item->getPathname() );
			}
		}

		@rmdir( $dir ); // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged, WordPress.WP.AlternativeFunctions.file_system_operations_rmdir -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.
	}
}
