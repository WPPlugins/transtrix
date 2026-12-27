<?php
/**
 * Builds a whole-site archive, a bounded step at a time.
 *
 * @package Transtrix
 */

namespace Transtrix\Fullsite;

use Transtrix\Contracts\Steppable;
use Transtrix\Package\Package_Store;
use Transtrix\Package\Stream_Zip_Writer;
use Transtrix\Runner\Budget;
use Transtrix\Runner\Step_State;
use WP_Error;

defined( 'ABSPATH' ) || exit;

/**
 * A second mode, not a module.
 *
 * It implements Steppable and nothing else. There is no Module here, because
 * there are no items to select, no per-item conflicts to resolve and nothing to
 * undo item by item — routing this through the module system would bend a
 * contract that four connectors depend on, to fit one screen.
 *
 * @since 0.1.0
 */
class Full_Site_Exporter implements Steppable {

	/**
	 * Phases, in the order they run.
	 */
	const PHASE_LIST     = 'list';
	const PHASE_DATABASE = 'database';
	const PHASE_FILES    = 'files';
	const PHASE_DONE     = 'complete';

	/**
	 * The job this exporter is running.
	 *
	 * @var string
	 */
	private $job_id;

	/**
	 * The entry journal, open for the length of one step.
	 *
	 * @var resource|null
	 */
	private $journal = null;

	/**
	 * Build an exporter for one job.
	 *
	 * @since 0.1.0
	 *
	 * @param string $job_id Job id.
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
		return 'full-site-export';
	}

	/**
	 * Work out what this run covers, and open the archive.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $args layers, package_id.
	 * @return array<string,mixed>|WP_Error
	 */
	public function plan( array $args ) {
		$layers = Layers::filter( isset( $args['layers'] ) ? (array) $args['layers'] : Layers::ids() );

		if ( array() === $layers ) {
			return new WP_Error( 'transtrix_no_layers', __( 'Choose at least one part of the site to export.', 'transtrix' ) );
		}

		$package_id = isset( $args['package_id'] ) ? (string) $args['package_id'] : Package_Store::new_id();
		$path       = Package_Store::path( $package_id );

		if ( is_wp_error( $path ) ) {
			return $path;
		}

		$work = Step_State::work_dir( $this->job_id );

		if ( is_wp_error( $work ) ) {
			return $work;
		}

		// The files are listed in the first steps, not here: on a large site
		// listing them outlasts one request.
		$units = File_Archiver::list_units( array_values( array_diff( $layers, array( Layers::DATABASE ) ) ) );

		if ( file_exists( $work . 'files.list' ) ) {
			wp_delete_file( $work . 'files.list' );
		}

		$tables     = in_array( Layers::DATABASE, $layers, true ) ? Db_Dumper::tables() : array();
		$table_rows = Db_Dumper::estimate_rows( $tables );

		// Progress is counted in bytes so a fast million-row database and a
		// slow folder of large images weigh what they cost. The table size is
		// MySQL's estimate; rows read are spread across it evenly.
		$db_bytes = array() === $tables ? 0 : max( $table_rows, Estimator::database()['bytes'] );

		// Start the archive empty so a resumed step has something to truncate to.
		$writer = Stream_Zip_Writer::open( $path, 0 );

		if ( is_wp_error( $writer ) ) {
			return $writer;
		}

		$writer->close();

		if ( file_exists( $work . 'entries.jsonl' ) ) {
			wp_delete_file( $work . 'entries.jsonl' );
		}

		return array(
			'phase'          => array() !== $units ? self::PHASE_LIST : ( array() === $tables ? self::PHASE_FILES : self::PHASE_DATABASE ),
			'layers'         => $layers,
			'package_id'     => $package_id,
			'archive'        => $path,
			'archive_offset' => 0,
			'journal_bytes'  => 0,
			'entries'        => 0,
			'snapshot_start' => gmdate( 'c' ),
			'snapshot_end'   => '',
			'db'             => array(
				'tables'     => array_values( $tables ),
				'index'      => 0,
				'column'     => '',
				'after'      => '',
				'part'       => 0,
				'opened'     => false,
				'rows'       => 0,
				'limit'      => Db_Dumper::CHUNK_ROWS,
				'read'       => 0,
				'rows_total' => $table_rows,
				'bytes'      => $db_bytes,
			),
			'list'           => array(
				'units'  => $units,
				'index'  => 0,
				'offset' => 0,
				'bytes'  => 0,
			),
			'files'          => array(
				'offset' => 0,
				'done'   => 0,
				'bytes'  => 0,
				'layers' => array(),
				'totals' => array(),
			),
			'total'          => $db_bytes,
			'done'           => 0,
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
		$writer = Stream_Zip_Writer::open( (string) $cursor['archive'], (int) $cursor['archive_offset'] );

		if ( is_wp_error( $writer ) ) {
			return $writer;
		}

		// The archive was just cut back to the saved offset; the journal of its
		// entries goes back to the same point, or a step that died would leave
		// lines describing entries that are no longer there.
		$this->journal_truncate( (int) ( $cursor['journal_bytes'] ?? 0 ) );

		$failures = array();

		try {
			while ( ! $budget->spent() && self::PHASE_DONE !== $cursor['phase'] ) {
				if ( self::PHASE_LIST === $cursor['phase'] ) {
					$cursor = $this->step_list( $cursor, $budget );
				} elseif ( self::PHASE_DATABASE === $cursor['phase'] ) {
					$cursor = $this->step_database( $cursor, $writer, $budget, $failures );
				} else {
					$cursor = $this->step_files( $cursor, $writer, $budget, $failures );
				}

				if ( is_wp_error( $cursor ) ) {
					return $cursor;
				}
			}
		} finally {
			$writer->close();

			if ( null !== $this->journal ) {
				fclose( $this->journal ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fclose -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.
				$this->journal = null;
			}
		}

		return array(
			'cursor'   => $cursor,
			'done'     => (int) $cursor['done'],
			'total'    => (int) $cursor['total'],
			'complete' => self::PHASE_DONE === $cursor['phase'],
			'failures' => $failures,
			// What the client shows per part: tables done, files written per layer.
			'detail'   => array(
				'tables' => array(
					'done'  => (int) $cursor['db']['index'],
					'total' => count( (array) $cursor['db']['tables'] ),
				),
				'files'  => isset( $cursor['files']['layers'] ) ? (array) $cursor['files']['layers'] : array(),
				'totals' => isset( $cursor['files']['totals'] ) ? (array) $cursor['files']['totals'] : array(),
			),
		);
	}

	/**
	 * Write the central directory and hand the package over.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $cursor Cursor.
	 * @return array<string,mixed>|WP_Error
	 */
	public function finish( array $cursor ) {
		$work = Step_State::work_dir( $this->job_id );

		if ( is_wp_error( $work ) ) {
			return $work;
		}

		$entries = $this->journal_read( $work . 'entries.jsonl' );

		$manifest = Full_Site_Manifest::build( $cursor, $entries );

		$writer = Stream_Zip_Writer::open( (string) $cursor['archive'], (int) $cursor['archive_offset'] );

		if ( is_wp_error( $writer ) ) {
			return $writer;
		}

		$entry = $writer->add_string( 'manifest.json', (string) wp_json_encode( $manifest ) );

		if ( is_wp_error( $entry ) ) {
			$writer->close();

			return $entry;
		}

		$entries[] = $entry;

		$size = $writer->finalize( $entries );

		$writer->close();

		if ( is_wp_error( $size ) ) {
			return $size;
		}

		return array(
			'package_id' => (string) $cursor['package_id'],
			'kind'       => 'full-site',
			'counts'     => array(
				'entries' => count( $entries ),
				'bytes'   => (int) $size,
			),
		);
	}

	/**
	 * Throw away a partial archive.
	 *
	 * An archive whose central directory was never written is not a valid zip,
	 * so a cancelled run cannot be mistaken for a restorable backup. It is still
	 * deleted, because a few hundred megabytes of nothing is rude.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $cursor Cursor.
	 * @return void
	 */
	public function cleanup( array $cursor ): void {
		if ( isset( $cursor['package_id'] ) ) {
			Package_Store::delete( (string) $cursor['package_id'] );
		}
	}

	/**
	 * An export can always be abandoned: nothing on this site is modified.
	 *
	 * @since 0.1.0
	 *
	 * @return array<int,string>
	 */
	public function uncancellable_phases(): array {
		return array();
	}

	/**
	 * One slice of the database dump.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $cursor   Cursor.
	 * @param Stream_Zip_Writer   $writer   Archive.
	 * @param Budget              $budget   Budget.
	 * @param array<int,mixed>    $failures Collected failures, by reference.
	 * @return array<string,mixed>|WP_Error
	 */
	private function step_database( array $cursor, Stream_Zip_Writer $writer, Budget $budget, array &$failures ) {
		$db = $cursor['db'];

		if ( ! isset( $db['tables'][ $db['index'] ] ) ) {
			$db['read']      = (int) $db['rows_total'];
			$cursor['phase'] = self::PHASE_FILES;
			$cursor['db']    = $db;
			$cursor['done']  = self::db_done( $db ) + (int) $cursor['files']['bytes'];

			return $cursor;
		}

		$table  = (string) $db['tables'][ $db['index'] ];
		$schema = '';

		if ( empty( $db['opened'] ) ) {
			$schema = Db_Dumper::schema( $table );

			if ( '' === $schema ) {
				return Db_Dumper::unreadable( $table );
			}

			$db['opened'] = true;
			$db['column'] = Db_Dumper::cursor_column( $table );
			$db['after']  = '' === $db['column'] ? 0 : '';
		}

		$rows    = array();
		$read    = 0;
		$weight  = 0;
		$drained = false;

		while ( ! $budget->spent() && $weight < Db_Dumper::PART_BYTES ) {
			$chunk = Db_Dumper::chunk( $table, (string) $db['column'], $db['after'], (int) $db['limit'] );

			if ( is_wp_error( $chunk ) ) {
				return $chunk;
			}

			if ( 0 === $chunk['read'] ) {
				$drained = true;
				break;
			}

			foreach ( $chunk['rows'] as $row ) {
				$rows[] = array_map( array( self::class, 'json_safe' ), $row );
			}

			$db['after'] = $chunk['after'];
			$read       += $chunk['read'];
			$weight     += self::weigh( $chunk['rows'] );

			// Back off when memory rather than time is the binding constraint,
			// so a table of unusually fat rows narrows instead of taking the
			// whole request down with it.
			if ( $budget->exhausted() ) {
				$db['limit'] = max( Db_Dumper::MIN_ROWS, (int) floor( $db['limit'] / 2 ) );
			}
		}

		if ( '' !== $schema || array() !== $rows ) {
			$payload = array(
				'table'  => $table,
				'schema' => $schema,
				'rows'   => $rows,
			);

			$json = wp_json_encode( $payload );

			if ( false === $json ) {
				return Db_Dumper::unreadable( $table );
			}

			$name  = sprintf( 'db/part-%05d.json.gz', (int) $db['part'] );
			$entry = $writer->add_string( $name, (string) gzencode( $json, 6 ) );

			if ( is_wp_error( $entry ) ) {
				return $entry;
			}

			$cursor = $this->journal( $cursor, $entry, $writer );

			$db['part'] = (int) $db['part'] + 1;
		}

		if ( $drained ) {
			$db['index']  = (int) $db['index'] + 1;
			$db['opened'] = false;
			$db['limit']  = Db_Dumper::CHUNK_ROWS;
		}

		$db['read']     = (int) $db['read'] + $read;
		$cursor['db']   = $db;
		$cursor['done'] = self::db_done( $db ) + (int) $cursor['files']['bytes'];

		return $cursor;
	}

	/**
	 * A column value as JSON can hold it.
	 *
	 * JSON is text: bytes that are not UTF-8 (a binary id, a hash, an encrypted
	 * field) would be altered on the way. Full_Site_Restorer turns these back.
	 *
	 * @since 1.0.0
	 *
	 * @param mixed $value Column value.
	 * @return mixed
	 */
	private static function json_safe( $value ) {
		return is_string( $value ) && 1 !== preg_match( '//u', $value ) ? array( 'base64' => base64_encode( $value ) ) : $value; // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_encode -- the only form binary data can take in JSON.
	}

	/**
	 * Bytes of the database estimate covered by the rows read so far.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $db Database cursor.
	 * @return int
	 */
	private static function db_done( array $db ): int {
		$rows = isset( $db['rows_total'] ) ? (int) $db['rows_total'] : 0;

		if ( $rows <= 0 ) {
			return 0;
		}

		return (int) ( (int) $db['bytes'] * min( 1, (int) $db['read'] / $rows ) );
	}

	/**
	 * Roughly how much memory a batch of rows is holding.
	 *
	 * @since 0.1.0
	 *
	 * @param array<int,array<string,mixed>> $rows Rows.
	 * @return int
	 */
	private static function weigh( array $rows ): int {
		$bytes = 0;

		foreach ( $rows as $row ) {
			foreach ( $row as $value ) {
				$bytes += strlen( (string) $value );
			}
		}

		return $bytes;
	}

	/**
	 * List as many files as the budget allows, then check the disk.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $cursor Cursor.
	 * @param Budget              $budget Budget.
	 * @return array<string,mixed>|WP_Error
	 */
	private function step_list( array $cursor, Budget $budget ) {
		$work = Step_State::work_dir( $this->job_id );

		if ( is_wp_error( $work ) ) {
			return $work;
		}

		$list = $work . 'files.list';
		$plan = $cursor['list'];

		// A step that died part way through a piece left some of its lines;
		// cut back to the last finished piece so none are listed twice.
		if ( file_exists( $list ) && filesize( $list ) > (int) $plan['offset'] ) {
			$handle = fopen( $list, 'r+b' ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fopen -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.

			if ( false !== $handle ) {
				ftruncate( $handle, (int) $plan['offset'] );
				fclose( $handle ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fclose -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.
			}
		}

		$units = (array) $plan['units'];
		$total = count( $units );

		while ( ! $budget->spent() && $plan['index'] < $total ) {
			$listed = File_Archiver::list_unit( $units[ $plan['index'] ], $list );

			if ( null === $listed ) {
				return new WP_Error( 'transtrix_file_list_unwritable', __( 'The list of files to export could not be saved. Check that the uploads folder is writable, then start the export again.', 'transtrix' ) );
			}

			clearstatcache( true, $list );

			$plan['offset'] = file_exists( $list ) ? (int) filesize( $list ) : 0;
			$plan['bytes'] += $listed['bytes'];
			++$plan['index'];

			if ( $listed['count'] > 0 ) {
				$cursor['files']['totals'][ $listed['layer'] ] = ( $cursor['files']['totals'][ $listed['layer'] ] ?? 0 ) + $listed['count'];
			}
		}

		$cursor['list'] = $plan;

		if ( $plan['index'] < $total ) {
			return $cursor;
		}

		$needs = (int) $plan['bytes'];
		$free  = Estimator::free_space( dirname( (string) $cursor['archive'] ) );

		if ( $free > 0 && $free < ( $needs * 1.1 ) ) {
			return new WP_Error(
				'transtrix_disk_full',
				sprintf(
					/* translators: 1: space needed, 2: space available. */
					__( 'Not enough disk space to create the package. It needs about %1$s and only %2$s is free. Free up space on the server, then try again.', 'transtrix' ),
					size_format( (int) ( $needs * 1.1 ) ),
					size_format( $free )
				)
			);
		}

		$cursor['total']        += $needs;
		$cursor['list']['units'] = array();
		$cursor['phase']         = array() === (array) $cursor['db']['tables'] ? self::PHASE_FILES : self::PHASE_DATABASE;

		return $cursor;
	}

	/**
	 * One slice of the file layers.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $cursor   Cursor.
	 * @param Stream_Zip_Writer   $writer   Archive.
	 * @param Budget              $budget   Budget.
	 * @param array<int,mixed>    $failures Collected failures, by reference.
	 * @return array<string,mixed>|WP_Error
	 */
	private function step_files( array $cursor, Stream_Zip_Writer $writer, Budget $budget, array &$failures ) {
		$work = Step_State::work_dir( $this->job_id );

		if ( is_wp_error( $work ) ) {
			return $work;
		}

		$list = $work . 'files.list';

		if ( ! is_readable( $list ) ) {
			$cursor['phase']        = self::PHASE_DONE;
			$cursor['snapshot_end'] = gmdate( 'c' );

			return $cursor;
		}

		// phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fopen -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.
		$handle = fopen( $list, 'rb' );

		if ( false === $handle ) {
			return new WP_Error( 'transtrix_file_list_unreadable', __( 'The list of files to export could not be read. Start the export again.', 'transtrix' ) );
		}

		fseek( $handle, (int) $cursor['files']['offset'] );

		while ( ! $budget->spent() ) {
			$line = fgets( $handle );

			if ( false === $line ) {
				$cursor['phase']        = self::PHASE_DONE;
				$cursor['snapshot_end'] = gmdate( 'c' );
				break;
			}

			$parts = explode( "\t", rtrim( $line, "\n" ) );

			if ( 3 !== count( $parts ) ) {
				continue;
			}

			list( $source, $name, $size ) = $parts;

			$result = $this->add_file( $writer, $cursor, $source, $name, (int) $size );

			if ( is_wp_error( $result ) ) {
				// A single unreadable file must not end the run. Name it and
				// carry on — a report that stops at the first problem is the
				// behaviour this plugin exists to replace.
				$failures[] = array(
					'item'   => $name,
					'reason' => $result->get_error_message(),
				);
			} else {
				$cursor = $result;
			}

			$cursor['files']['offset'] = ftell( $handle );
			$cursor['files']['done']   = (int) $cursor['files']['done'] + 1;

			// Entry names are files/<layer>/…, so the layer is the second segment.
			$segments = explode( '/', $name, 3 );
			$layer    = isset( $segments[1] ) ? $segments[1] : '';

			if ( ! isset( $cursor['files']['layers'][ $layer ] ) ) {
				$cursor['files']['layers'][ $layer ] = 0;
			}

			++$cursor['files']['layers'][ $layer ];
			$cursor['files']['bytes'] = (int) $cursor['files']['bytes'] + (int) $size;
			$cursor['done']           = self::db_done( $cursor['db'] ) + (int) $cursor['files']['bytes'];
		}

		fclose( $handle ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fclose -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.

		return $cursor;
	}

	/**
	 * Add one file, splitting it when it is too large for a single step.
	 *
	 * @since 0.1.0
	 *
	 * @param Stream_Zip_Writer   $writer Archive.
	 * @param array<string,mixed> $cursor Cursor.
	 * @param string              $source Absolute path.
	 * @param string              $name   Entry name.
	 * @param int                 $size   File size.
	 * @return array<string,mixed>|WP_Error
	 */
	private function add_file( Stream_Zip_Writer $writer, array $cursor, string $source, string $name, int $size ) {
		$total = File_Archiver::parts_for( $size );

		for ( $part = 0; $part < $total; $part++ ) {
			$from   = $part * File_Archiver::PART_BYTES;
			$length = (int) min( File_Archiver::PART_BYTES, $size - $from );

			$entry = $writer->add_file_range( File_Archiver::part_name( $name, $part, $total ), $source, $from, $length );

			if ( is_wp_error( $entry ) ) {
				return $entry;
			}

			$cursor = $this->journal( $cursor, $entry, $writer );
		}

		return $cursor;
	}

	/**
	 * Record an entry, then commit the offset it ended at.
	 *
	 * Order matters: the journal line is on disk before the offset moves, so a
	 * crash between the two leaves an entry that the next step's truncate
	 * removes and this journal line describes. The reverse order would leave a
	 * committed offset pointing at an entry nothing knows about.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $cursor Cursor.
	 * @param array<string,mixed> $entry  Entry record.
	 * @param Stream_Zip_Writer   $writer Archive.
	 * @return array<string,mixed>
	 */
	private function journal( array $cursor, array $entry, Stream_Zip_Writer $writer ): array {
		// Opened once per step: once per file costs more than the file on a
		// site with a hundred thousand of them.
		if ( null === $this->journal ) {
			$work = Step_State::work_dir( $this->job_id );

			if ( ! is_wp_error( $work ) ) {
				$handle        = fopen( $work . 'entries.jsonl', 'ab' ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fopen -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.
				$this->journal = false === $handle ? null : $handle;
			}
		}

		if ( null !== $this->journal ) {
			$written = fwrite( $this->journal, wp_json_encode( $entry ) . "\n" ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fwrite -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.

			$cursor['journal_bytes'] = (int) ( $cursor['journal_bytes'] ?? 0 ) + (int) $written;
		}

		$cursor['archive_offset'] = $writer->offset();
		$cursor['entries']        = (int) $cursor['entries'] + 1;

		return $cursor;
	}

	/**
	 * Cut the entry journal back to what the saved cursor knows about.
	 *
	 * @since 0.1.0
	 *
	 * @param int $bytes Journal length the cursor recorded.
	 * @return void
	 */
	private function journal_truncate( int $bytes ): void {
		$work = Step_State::work_dir( $this->job_id );

		if ( is_wp_error( $work ) || ! file_exists( $work . 'entries.jsonl' ) ) {
			return;
		}

		clearstatcache( true, $work . 'entries.jsonl' );

		if ( filesize( $work . 'entries.jsonl' ) <= $bytes ) {
			return;
		}

		// phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fopen -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.
		$handle = fopen( $work . 'entries.jsonl', 'r+b' );

		if ( false !== $handle ) {
			ftruncate( $handle, $bytes );
			fclose( $handle ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fclose -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.
		}
	}

	/**
	 * Read the entry journal back.
	 *
	 * @since 0.1.0
	 *
	 * @param string $path Journal path.
	 * @return array<int,array<string,mixed>>
	 */
	private function journal_read( string $path ): array {
		if ( ! is_readable( $path ) ) {
			return array();
		}

		$entries = array();

		// phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fopen -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.
		$handle = fopen( $path, 'rb' );

		if ( false === $handle ) {
			return array();
		}

		while ( true ) {
			$line = fgets( $handle );

			if ( false === $line ) {
				break;
			}

			$decoded = json_decode( trim( $line ), true );

			if ( is_array( $decoded ) && isset( $decoded['name'] ) ) {
				$entries[] = $decoded;
			}
		}

		fclose( $handle ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fclose -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.

		return $entries;
	}
}
