<?php
/**
 * What is in a whole-site archive, and where it came from.
 *
 * @package Transtrix
 */

namespace Transtrix\Fullsite;

use Transtrix\Package\Manifest;

defined( 'ABSPATH' ) || exit;

/**
 * The manifest a restore reads before it touches anything.
 *
 * It carries the snapshot window deliberately. A database dumped over four
 * minutes on a live site is not a consistent snapshot — a transaction cannot be
 * held across requests, so rows written during the dump may be caught or missed
 * depending on when their table was reached. Every tool in this category has
 * that property. Recording the window, and saying so in the report, is the part
 * that is ours to get right.
 *
 * @since 0.1.0
 */
class Full_Site_Manifest {

	/**
	 * Build the manifest for a finished archive.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed>            $cursor  Final cursor.
	 * @param array<int,array<string,mixed>> $entries Archive entries.
	 * @return array<string,mixed>
	 */
	public static function build( array $cursor, array $entries ): array {
		$bytes = 0;

		foreach ( $entries as $entry ) {
			$bytes += (int) $entry['size'];
		}

		return array(
			'format_version' => Manifest::FORMAT_VERSION,
			'kind'           => 'full-site',
			'generated_at'   => gmdate( 'c' ),
			'plugin_version' => defined( 'TRANSTRIX_VERSION' ) ? TRANSTRIX_VERSION : '',
			'layers'         => isset( $cursor['layers'] ) ? array_values( (array) $cursor['layers'] ) : array(),
			'environment'    => Environment_Guard::describe(),
			'snapshot'       => array(
				'started'  => isset( $cursor['snapshot_start'] ) ? (string) $cursor['snapshot_start'] : '',
				'finished' => isset( $cursor['snapshot_end'] ) ? (string) $cursor['snapshot_end'] : '',
				'note'     => __( 'The database was read over this window while the site stayed online, so it is a copy rather than a frozen snapshot.', 'transtrix' ),
			),
			'entries'        => array_map(
				static function ( array $entry ) {
					return array(
						'name' => $entry['name'],
						'size' => (int) $entry['size'],
						'crc'  => (int) $entry['crc'],
					);
				},
				$entries
			),
			'totals'         => array(
				'entries' => count( $entries ),
				'bytes'   => $bytes,
			),
		);
	}

	/**
	 * Read a manifest out of an opened archive.
	 *
	 * @since 0.1.0
	 *
	 * @param \ZipArchive $zip Archive.
	 * @return array<string,mixed>|null
	 */
	public static function from_archive( \ZipArchive $zip ): ?array {
		$raw = $zip->getFromName( 'manifest.json' );

		if ( false === $raw ) {
			return null;
		}

		$decoded = json_decode( $raw, true );

		if ( ! is_array( $decoded ) || ! isset( $decoded['kind'] ) || 'full-site' !== $decoded['kind'] ) {
			return null;
		}

		return $decoded;
	}
}
