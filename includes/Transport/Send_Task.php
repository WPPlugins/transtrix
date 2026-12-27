<?php
/**
 * Sends a finished package to another site, one piece at a time.
 *
 * @package Transtrix
 */

namespace Transtrix\Transport;

use Transtrix\Contracts\Steppable;
use Transtrix\Package\Package_Reader;
use Transtrix\Package\Package_Store;
use Transtrix\Runner\Budget;
use WP_Error;

defined( 'ABSPATH' ) || exit;

/**
 * Sending replaces download and upload, and nothing else.
 *
 * The package is already built and stays in the store; this only carries it
 * across. How far it has got lives in the cursor as a byte offset, and the
 * receiving site is the authority on that offset: when the two disagree, its
 * count wins. That is all resuming needs.
 *
 * A dropped connection is not a failure. The step returns normally, marked
 * stalled, and the next step tries the same piece again; only an answer that
 * can never change (a dead key, a refused file) fails the job.
 *
 * @since 1.0.0
 */
class Send_Task implements Steppable {

	const ID = 'send-package';

	/**
	 * Constructor. The signature every task shares; a send keeps no per-job state outside its cursor.
	 *
	 * @param string $job_id Job id.
	 */
	public function __construct( string $job_id = '' ) {
		unset( $job_id );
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
	 * Check the package and the connection, and refuse a send that cannot work.
	 *
	 * @param array<string,mixed> $args package_id, connection_id, name.
	 * @return array<string,mixed>|WP_Error
	 */
	public function plan( array $args ) {
		$package_id = (string) ( $args['package_id'] ?? '' );
		$path       = Package_Store::path( $package_id );

		if ( is_wp_error( $path ) || ! is_readable( $path ) ) {
			return new WP_Error( 'transtrix_package_missing', __( 'The package to send could not be found. Build it again.', 'transtrix' ) );
		}

		$manifest = Package_Reader::peek( $path );

		if ( is_wp_error( $manifest ) ) {
			return $manifest;
		}

		$site = Remote_Site::load( (string) ( $args['connection_id'] ?? '' ) );

		if ( is_wp_error( $site ) ) {
			return $site;
		}

		$total    = (int) filesize( $path );
		$kind     = 'full-site' === ( $manifest['kind'] ?? '' ) ? 'full-site' : 'module';
		$module   = 'module' === $kind ? Package_Reader::module_id( $path ) : '';
		$findings = Connection_Checks::findings( Remote_Site::local(), $site->described(), $kind, $total, $module, Remote_Site::module_label( $module ) );

		foreach ( $findings as $finding ) {
			if ( Connection_Checks::BLOCKER === $finding['level'] ) {
				return new WP_Error( 'transtrix_send_blocked', $finding['message'] );
			}
		}

		return array(
			'phase'         => 'send',
			'package_id'    => $package_id,
			'connection_id' => (string) $args['connection_id'],
			'upload_id'     => Package_Store::new_id(),
			'name'          => '' !== (string) ( $args['name'] ?? '' ) ? (string) $args['name'] : $package_id . '.zip',
			'host'          => $site->host(),
			'kind'          => $kind,
			'offset'        => 0,
			'total'         => $total,
			'chunk'         => max( Inbox::MIN_CHUNK, min( Inbox::MAX_CHUNK, $site->chunk() ) ),
			'stalls'        => 0,
			'remote'        => array(),
			'held'          => '',
		);
	}

	/**
	 * Send pieces until the budget is spent or the package is across.
	 *
	 * @param array<string,mixed> $cursor Cursor.
	 * @param Budget              $budget Step budget.
	 * @return array<string,mixed>|WP_Error
	 */
	public function step( array $cursor, Budget $budget ) {
		$site = Remote_Site::load( (string) $cursor['connection_id'] );
		$path = Package_Store::path( (string) $cursor['package_id'] );

		if ( is_wp_error( $site ) ) {
			return $site;
		}

		if ( 'apply' === $cursor['phase'] ) {
			return $this->apply( $cursor, $site );
		}

		// phpcs:disable WordPress.WP.AlternativeFunctions -- reading the stored package piece by piece.
		$file = is_wp_error( $path ) ? false : fopen( $path, 'rb' );

		if ( false === $file ) {
			return new WP_Error( 'transtrix_package_missing', __( 'The package to send could not be found. Build it again.', 'transtrix' ) );
		}

		$stalled  = '';
		$complete = false;

		do {
			fseek( $file, (int) $cursor['offset'] );

			$piece  = (string) fread( $file, (int) $cursor['chunk'] );
			$answer = $site->send_chunk( (string) $cursor['upload_id'], (int) $cursor['offset'], (int) $cursor['total'], (string) $cursor['name'], $piece );

			if ( is_wp_error( $answer ) ) {
				$data = (array) $answer->get_error_data();

				// The other site knows how much it holds; carry on from there.
				if ( isset( $data['received'] ) && 'transtrix_upload_out_of_order' === $answer->get_error_code() && (int) $data['received'] !== (int) $cursor['offset'] ) {
					$cursor['offset'] = (int) $data['received'];
					continue;
				}

				if ( empty( $data['retry'] ) ) {
					fclose( $file );

					return $answer;
				}

				// A timeout usually means the piece is too large for that host.
				if ( 'transtrix_remote_timeout' === $answer->get_error_code() ) {
					$cursor['chunk'] = max( Inbox::MIN_CHUNK, (int) floor( (int) $cursor['chunk'] / 2 ) );
				}

				++$cursor['stalls'];
				$stalled = $answer->get_error_message();
				break;
			}

			$cursor['stalls'] = 0;

			if ( isset( $answer['package_id'] ) ) {
				$cursor['offset'] = (int) $cursor['total'];

				// The other site imports it itself: this job carries on until that is done.
				if ( empty( $answer['apply'] ) ) {
					$complete = true;
				} else {
					$cursor['phase'] = 'apply';
				}

				break;
			}

			$cursor['offset'] = (int) ( $answer['received'] ?? $cursor['offset'] );
		} while ( ! $budget->spent() );

		fclose( $file );
		// phpcs:enable

		return $this->result( $cursor, $complete, $stalled );
	}

	/**
	 * Ask the other site for one more step of its import.
	 *
	 * @param array<string,mixed> $cursor Cursor.
	 * @param Remote_Site         $site   The other site.
	 * @return array<string,mixed>|WP_Error
	 */
	private function apply( array $cursor, Remote_Site $site ) {
		$answer = $site->apply();

		if ( is_wp_error( $answer ) ) {
			$data = (array) $answer->get_error_data();

			if ( empty( $data['retry'] ) ) {
				return $answer;
			}

			++$cursor['stalls'];

			return $this->result( $cursor, false, $answer->get_error_message() );
		}

		$cursor['stalls'] = 0;

		// The import there ended, but not well: that is this send's failure too.
		if ( ! empty( $answer['complete'] ) && 'complete' !== ( $answer['status'] ?? 'complete' ) ) {
			$last = isset( $answer['failures'] ) && is_array( $answer['failures'] ) ? end( $answer['failures'] ) : array();

			return new WP_Error(
				'transtrix_remote_import_failed',
				! empty( $last['reason'] ) ? (string) $last['reason'] : __( 'The import on the other site stopped before it finished.', 'transtrix' )
			);
		}

		// Delivered, but that site will not import it by itself. Not a failure: it waits there.
		if ( ! empty( $answer['held'] ) ) {
			$cursor['held'] = (string) ( $answer['message'] ?? '' );

			return $this->result( $cursor, true, '' );
		}

		$cursor['remote'] = array(
			'done'     => (int) ( $answer['done'] ?? 0 ),
			'total'    => (int) ( $answer['total'] ?? 0 ),
			'phase'    => (string) ( $answer['phase'] ?? '' ),
			'counts'   => isset( $answer['counts'] ) && is_array( $answer['counts'] ) ? $answer['counts'] : array(),
			'failures' => isset( $answer['failures'] ) && is_array( $answer['failures'] ) ? count( $answer['failures'] ) : 0,
			// What the other site left out and why, in its own words.
			'warnings' => isset( $answer['warnings'] ) && is_array( $answer['warnings'] ) ? array_slice( array_column( $answer['warnings'], 'reason' ), 0, 5 ) : array(),
		);

		return $this->result( $cursor, ! empty( $answer['complete'] ), '' );
	}

	/**
	 * The step answer, in the shape Step_Loop expects.
	 *
	 * @param array<string,mixed> $cursor   Cursor.
	 * @param bool                $complete Whether nothing is left to do.
	 * @param string              $stalled  Why the last request did not get through; empty when it did.
	 * @return array<string,mixed>
	 */
	private function result( array $cursor, bool $complete, string $stalled ): array {
		return array(
			'cursor'   => $cursor,
			'done'     => (int) $cursor['offset'],
			'total'    => (int) $cursor['total'],
			'complete' => $complete,
			'failures' => array(),
			'detail'   => array(
				'host'    => (string) $cursor['host'],
				'phase'   => (string) $cursor['phase'],
				'sent'    => (int) $cursor['offset'],
				'total'   => (int) $cursor['total'],
				'remote'  => (array) ( $cursor['remote'] ?? array() ),
				'held'    => (string) ( $cursor['held'] ?? '' ),
				'stalled' => '' !== $stalled,
				'stalls'  => (int) $cursor['stalls'],
				'message' => $stalled,
			),
		);
	}

	/**
	 * Record where the package went and drop the stored connection.
	 *
	 * @param array<string,mixed> $cursor Final cursor.
	 * @return array<string,mixed>
	 */
	public function finish( array $cursor ) {
		Remote_Site::forget( (string) $cursor['connection_id'] );

		return array(
			'sent_to'  => (string) $cursor['host'],
			'counts'   => array( 'bytes' => (int) $cursor['total'] ),
			// Whether the other site imported it, and why not when it did not.
			'imported' => 'apply' === $cursor['phase'] && '' === (string) ( $cursor['held'] ?? '' ),
			'held'     => (string) ( $cursor['held'] ?? '' ),
		);
	}

	/**
	 * Tell the other site to drop what it holds. The package here is untouched.
	 *
	 * @param array<string,mixed> $cursor Cursor as far as it got.
	 * @return void
	 */
	public function cleanup( array $cursor ): void {
		$site = Remote_Site::load( (string) ( $cursor['connection_id'] ?? '' ) );

		if ( ! is_wp_error( $site ) ) {
			$site->cancel();
		}
	}

	/**
	 * A send can always be stopped: nothing on either site has changed.
	 *
	 * @return array<int,string>
	 */
	public function uncancellable_phases(): array {
		return array();
	}
}
