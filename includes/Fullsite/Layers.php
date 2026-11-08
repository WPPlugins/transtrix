<?php
/**
 * What a whole-site archive is made of.
 *
 * @package Transtrix
 */

namespace Transtrix\Fullsite;

defined( 'ABSPATH' ) || exit;

/**
 * The four layers the export screen offers, and what each one covers.
 *
 * Kept declarative on purpose: the screen, the CLI, the estimator and the
 * restorer all need the same list, and four copies of it drift.
 *
 * @since 0.1.0
 */
class Layers {

	/**
	 * Layer ids, in the order the prototype shows them.
	 */
	const DATABASE = 'database';
	const UPLOADS  = 'uploads';
	const THEMES   = 'themes';
	const PLUGINS  = 'plugins';

	/**
	 * Every layer id.
	 *
	 * @since 0.1.0
	 *
	 * @return array<int,string>
	 */
	public static function ids(): array {
		return array( self::DATABASE, self::UPLOADS, self::THEMES, self::PLUGINS );
	}

	/**
	 * Labels and descriptions for the UI.
	 *
	 * @since 0.1.0
	 *
	 * @return array<string,array<string,string>>
	 */
	public static function describe(): array {
		return array(
			self::DATABASE => array(
				'label'       => __( 'Database', 'transtrix' ),
				'description' => __( 'All content and settings. Temporary data and spam are left out.', 'transtrix' ),
			),
			self::UPLOADS  => array(
				'label'       => __( 'Media uploads', 'transtrix' ),
				'description' => __( 'Everything in the uploads folder.', 'transtrix' ),
			),
			self::THEMES   => array(
				'label'       => __( 'Themes', 'transtrix' ),
				'description' => __( 'The active theme, and its parent when it has one.', 'transtrix' ),
			),
			self::PLUGINS  => array(
				'label'       => __( 'Plugins', 'transtrix' ),
				'description' => __( 'Installed plugins, so the new site has the same features.', 'transtrix' ),
			),
		);
	}

	/**
	 * Keep only ids that are real layers.
	 *
	 * @since 0.1.0
	 *
	 * @param array<int,string> $ids Requested layers.
	 * @return array<int,string>
	 */
	public static function filter( array $ids ): array {
		return array_values( array_intersect( self::ids(), array_map( 'strval', $ids ) ) );
	}

	/**
	 * The directory a file layer archives, and the prefix it takes inside the zip.
	 *
	 * @since 0.1.0
	 *
	 * @param string $layer Layer id.
	 * @return array<int,array<string,string>> Zero or more source/prefix pairs.
	 */
	public static function sources( string $layer ): array {
		if ( self::UPLOADS === $layer ) {
			$uploads = wp_upload_dir();

			if ( ! empty( $uploads['error'] ) ) {
				return array();
			}

			return array(
				array(
					'path'   => untrailingslashit( $uploads['basedir'] ),
					'prefix' => 'files/uploads',
				),
			);
		}

		if ( self::THEMES === $layer ) {
			$out   = array();
			$theme = wp_get_theme();

			foreach ( array_filter( array( $theme, $theme->parent() ) ) as $one ) {
				$out[] = array(
					'path'   => untrailingslashit( $one->get_stylesheet_directory() ),
					'prefix' => 'files/themes/' . $one->get_stylesheet(),
				);
			}

			return $out;
		}

		if ( self::PLUGINS === $layer ) {
			return array(
				array(
					'path'   => untrailingslashit( WP_PLUGIN_DIR ),
					'prefix' => 'files/plugins',
				),
			);
		}

		return array();
	}
}
