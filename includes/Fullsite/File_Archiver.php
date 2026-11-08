<?php
/**
 * Enumerates the files a layer archives, and what never travels.
 *
 * @package Transtrix
 */

namespace Transtrix\Fullsite;

use Transtrix\Package\Package_Store;

defined( 'ABSPATH' ) || exit;

/**
 * Builds the file list once, then the exporter walks it across many steps.
 *
 * The list lives on disk in the job's work directory, not in an option: a large
 * site has hundreds of thousands of paths and an option row is the wrong place
 * for megabytes of them.
 *
 * Nothing is ever copied into a staging directory before being archived. Doing
 * that needs twice the disk, on precisely the hosts that do not have it.
 *
 * @since 0.1.0
 */
class File_Archiver {

	/**
	 * Largest slice of a single file written as one archive entry.
	 *
	 * Bigger files become several entries, reassembled on restore. That is what
	 * lets every entry finish inside one step, which is what makes resuming
	 * mid-file unnecessary.
	 */
	const PART_BYTES = 8388608;

	/**
	 * Suffix marking one slice of a split file.
	 */
	const PART_SUFFIX = '.siepart-';

	/**
	 * The pieces the file list is built from, one per request step.
	 *
	 * Listing a large site in one request outlasts a web server's time limit
	 * (180,000 files is common once plugins are counted), so each source is
	 * split into the files directly in it, then each folder under it. Finding
	 * the pieces only reads the top level of each source.
	 *
	 * @since 0.1.0
	 *
	 * @param array<int,string> $layers Layer ids.
	 * @return array<int,array{path:string,root:string,prefix:string,shallow:bool}>
	 */
	public static function list_units( array $layers ): array {
		$skip  = self::skipped();
		$names = self::skipped_names();
		$units = array();

		foreach ( $layers as $layer ) {
			foreach ( Layers::sources( $layer ) as $source ) {
				$root = $source['path'];

				if ( ! is_dir( $root ) ) {
					continue;
				}

				$units[] = array(
					'path'    => $root,
					'root'    => $root,
					'prefix'  => $source['prefix'],
					'shallow' => true,
				);

				foreach ( new \FilesystemIterator( $root, \FilesystemIterator::SKIP_DOTS ) as $child ) {
					if ( $child->isDir() && ! self::excluded( $child, $skip, $names ) ) {
						$units[] = array(
							'path'    => $child->getPathname(),
							'root'    => $root,
							'prefix'  => $source['prefix'],
							'shallow' => false,
						);
					}
				}
			}
		}

		return $units;
	}

	/**
	 * Append one piece's files to the list.
	 *
	 * @since 0.1.0
	 *
	 * @param array{path:string,root:string,prefix:string,shallow:bool} $unit      From list_units().
	 * @param string                                                    $list_path The list file.
	 * @return array{count:int,bytes:int,layer:string}|null Null when the list cannot be written.
	 */
	public static function list_unit( array $unit, string $list_path ): ?array {
		// phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fopen -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.
		$out = fopen( $list_path, 'ab' );

		if ( false === $out ) {
			return null;
		}

		$count = 0;
		$bytes = 0;
		$files = $unit['shallow'] ? self::files_in( $unit['path'] ) : self::walk( $unit['path'] );

		foreach ( $files as $file ) {
			$relative = substr( $file, strlen( $unit['root'] ) + 1 );
			$size     = (int) filesize( $file );

			fwrite( $out, $file . "\t" . $unit['prefix'] . '/' . $relative . "\t" . $size . "\n" ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fwrite -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.

			++$count;
			$bytes += $size;
		}

		fclose( $out ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fclose -- direct file I/O; WP_Filesystem needs credentials a REST request does not have.

		return array(
			'count' => $count,
			'bytes' => $bytes,
			'layer' => explode( '/', $unit['prefix'] . '/' )[1],
		);
	}

	/**
	 * Total bytes a layer would contribute, without listing it to disk.
	 *
	 * @since 0.1.0
	 *
	 * @param string $layer Layer id.
	 * @return array{count:int,bytes:int}
	 */
	public static function measure( string $layer ): array {
		$count = 0;
		$bytes = 0;

		foreach ( Layers::sources( $layer ) as $source ) {
			foreach ( self::walk( $source['path'] ) as $file ) {
				++$count;
				$bytes += (int) filesize( $file );
			}
		}

		return array(
			'count' => $count,
			'bytes' => $bytes,
		);
	}

	/**
	 * Every readable file under a directory, skipping what must not travel.
	 *
	 * @since 0.1.0
	 *
	 * @param string $root Directory.
	 * @return \Generator<string>
	 */
	public static function walk( string $root ): \Generator {
		if ( ! is_dir( $root ) ) {
			return;
		}

		$skip  = self::skipped();
		$names = self::skipped_names();

		$iterator = new \RecursiveIteratorIterator(
			new \RecursiveCallbackFilterIterator(
				new \RecursiveDirectoryIterator( $root, \FilesystemIterator::SKIP_DOTS ),
				static function ( \SplFileInfo $current ) use ( $skip, $names ) {
					// Rejecting a directory here prunes the whole subtree, which
					// is the point: a node_modules tree is skipped without being
					// walked, not walked and then discarded.
					return ! self::excluded( $current, $skip, $names );
				}
			),
			\RecursiveIteratorIterator::LEAVES_ONLY
		);

		foreach ( $iterator as $file ) {
			if ( $file->isFile() && $file->isReadable() ) {
				yield $file->getPathname();
			}
		}
	}

	/**
	 * The readable files directly in a directory, not in folders under it.
	 *
	 * @since 0.1.0
	 *
	 * @param string $dir Directory.
	 * @return \Generator<string>
	 */
	private static function files_in( string $dir ): \Generator {
		$skip  = self::skipped();
		$names = self::skipped_names();

		foreach ( new \FilesystemIterator( $dir, \FilesystemIterator::SKIP_DOTS ) as $file ) {
			if ( $file->isFile() && $file->isReadable() && ! self::excluded( $file, $skip, $names ) ) {
				yield $file->getPathname();
			}
		}
	}

	/**
	 * Whether a file or folder stays out of every archive.
	 *
	 * @since 0.1.0
	 *
	 * @param \SplFileInfo      $current File or folder.
	 * @param array<int,string> $skip    From skipped().
	 * @param array<int,string> $names   From skipped_names().
	 * @return bool
	 */
	private static function excluded( \SplFileInfo $current, array $skip, array $names ): bool {
		// A link can lead out of the layer (wp-config.php, the rest of the
		// server) or back into itself. Neither belongs in a package.
		if ( $current->isLink() || in_array( $current->getFilename(), $names, true ) ) {
			return true;
		}

		$path = wp_normalize_path( $current->getPathname() );

		foreach ( $skip as $excluded ) {
			if ( $path === $excluded || 0 === strpos( $path . '/', $excluded . '/' ) ) {
				return true;
			}
		}

		return false;
	}

	/**
	 * Directory names that are skipped wherever they appear.
	 *
	 * These are build and tooling artefacts. None of them is needed to run the
	 * site at the destination, and they are enormous: a development checkout of
	 * this very site carries 50 node_modules directories inside wp-content, and
	 * archiving them would turn a modest site into tens of gigabytes that the
	 * destination throws away.
	 *
	 * A site owner who genuinely wants them can add them back through the
	 * filter below.
	 */
	const SKIP_NAMES = array( 'node_modules', '.git', '.svn', '.DS_Store', '.sass-cache', 'bower_components' );

	/**
	 * Paths that never enter an archive.
	 *
	 * The package directory is the one that matters. Without it the uploads layer
	 * archives the package directory, so the archive contains itself plus every
	 * package ever built — the classic way a hand-rolled backup plugin turns a
	 * 200 MB site into a 4 GB download.
	 *
	 * @since 0.1.0
	 *
	 * @return array<int,string>
	 */
	public static function skipped(): array {
		$skip    = array();
		$uploads = wp_upload_dir();

		if ( empty( $uploads['error'] ) ) {
			$skip[] = wp_normalize_path( untrailingslashit( $uploads['basedir'] ) . '/' . Package_Store::DIRNAME );
		}

		/**
		 * Filter the absolute paths excluded from every archive.
		 *
		 * @param array<int,string> $skip Normalised absolute paths.
		 */
		return (array) apply_filters( 'transtrix_fullsite_skip_paths', $skip );
	}

	/**
	 * Directory names skipped wherever they occur.
	 *
	 * @since 0.1.0
	 *
	 * @return array<int,string>
	 */
	public static function skipped_names(): array {
		/**
		 * Filter the directory names excluded from every archive.
		 *
		 * @param array<int,string> $names Directory names.
		 */
		return (array) apply_filters( 'transtrix_fullsite_skip_names', self::SKIP_NAMES );
	}

	/**
	 * How many entries a file of this size becomes.
	 *
	 * @since 0.1.0
	 *
	 * @param int $size File size.
	 * @return int
	 */
	public static function parts_for( int $size ): int {
		return $size > self::PART_BYTES ? (int) ceil( $size / self::PART_BYTES ) : 1;
	}

	/**
	 * The entry name for one slice.
	 *
	 * @since 0.1.0
	 *
	 * @param string $name  Base entry name.
	 * @param int    $part  Slice index.
	 * @param int    $total Total slices.
	 * @return string
	 */
	public static function part_name( string $name, int $part, int $total ): string {
		return $total > 1 ? $name . self::PART_SUFFIX . sprintf( '%04d', $part ) : $name;
	}
}
