<?php
/**
 * The admin menu and the React mount point.
 *
 * @package Transtrix
 */

namespace Transtrix\Admin;

use Transtrix\Rest\Controllers\Controller;
use Transtrix\Settings;
use Transtrix\Transport\Inbox;

defined( 'ABSPATH' ) || exit;

/**
 * The only PHP that knows the admin app exists.
 *
 * One page, one mount point: the app routes internally through the hash, so a
 * submenu is a link into a route rather than a second render callback.
 *
 * @since 0.1.0
 */
class Admin_Page {

	/**
	 * Menu slug.
	 */
	const SLUG = 'transtrix';

	/**
	 * Script handle.
	 */
	const HANDLE = 'transtrix-admin';

	/**
	 * Hook the page up.
	 *
	 * @since 0.1.0
	 * @since 1.0.0 Hides other plugins' notices on the Transtrix screen.
	 *
	 * @return void
	 */
	public function register(): void {
		add_action( 'admin_menu', array( $this, 'add_pages' ) );
		add_action( 'admin_enqueue_scripts', array( $this, 'menu_icon_style' ) );
		add_action( 'admin_enqueue_scripts', array( $this, 'enqueue' ) );
		add_action( 'in_admin_header', array( $this, 'hide_notices' ), 5 );
	}

	/**
	 * Clear every notice on the Transtrix screen, then add back our own.
	 *
	 * Runs on in_admin_header: after notices are registered, before they print.
	 *
	 * @since 1.0.0
	 *
	 * @return void
	 */
	public function hide_notices(): void {
		$screen = get_current_screen();

		if ( null === $screen || 'toplevel_page_' . self::SLUG !== $screen->id ) {
			return;
		}

		foreach ( array( 'admin_notices', 'all_admin_notices', 'network_admin_notices', 'user_admin_notices' ) as $hook ) {
			remove_all_actions( $hook );
		}

		if ( ! is_readable( TRANSTRIX_PATH . 'dist/admin.asset.php' ) ) {
			add_action( 'admin_notices', array( $this, 'build_notice' ) );
		}
	}

	/**
	 * Register the menu and its submenus.
	 *
	 * @since 0.1.0
	 *
	 * @return void
	 */
	public function add_pages(): void {
		$capability = Settings::capability();

		add_menu_page(
			__( 'Transtrix', 'transtrix' ),
			__( 'Transtrix', 'transtrix' ),
			$capability,
			self::SLUG,
			array( $this, 'render' ),
			// A file URL, not a data URI: WordPress repaints data-URI SVGs in a
			// single admin colour, which would flatten the coloured logo.
			TRANSTRIX_URL . 'assets/admin/logos/transtrix-menu.svg',
			76
		);

		foreach ( $this->submenus() as $fragment => $title ) {
			add_submenu_page(
				self::SLUG,
				$title,
				$title,
				// Settings save through an administrator-only route; an editor
				// given access to Transtrix would only reach a form that refuses.
				'/settings' === $fragment ? 'manage_options' : $capability,
				'' === $fragment ? self::SLUG : self::SLUG . '#' . $fragment,
				array( $this, 'render' )
			);
		}
	}

	/**
	 * Core dims image menu icons to 60% and pads them for a 20px glyph; the
	 * logo is a full-colour 24px mark, so undo both. Runs on every admin screen
	 * because the menu does.
	 *
	 * @since 0.1.0
	 *
	 * @return void
	 */
	public function menu_icon_style(): void {
		wp_add_inline_style(
			'admin-menu',
			'#toplevel_page_' . self::SLUG . ' .wp-menu-image img{opacity:1;padding-top:5px}'
		);
	}

	/**
	 * The mount point. Everything else is React.
	 *
	 * @since 0.1.0
	 *
	 * @return void
	 */
	public function render(): void {
		if ( ! current_user_can( Settings::capability() ) ) {
			wp_die( esc_html__( 'You do not have permission to access this page.', 'transtrix' ) );
		}

		echo '<div id="transtrix-app"></div>';
	}

	/**
	 * Enqueue the app on its own screen only.
	 *
	 * @since 0.1.0
	 * @since 1.0.0 The build notice moved to hide_notices().
	 *
	 * @param string $hook_suffix Current admin page.
	 * @return void
	 */
	public function enqueue( string $hook_suffix ): void {
		if ( 'toplevel_page_' . self::SLUG !== $hook_suffix ) {
			return;
		}

		$asset_file = TRANSTRIX_PATH . 'dist/admin.asset.php';

		// hide_notices() shows the build notice.
		if ( ! is_readable( $asset_file ) ) {
			return;
		}

		$asset = require $asset_file;

		wp_enqueue_script(
			self::HANDLE,
			TRANSTRIX_URL . 'dist/admin.js',
			isset( $asset['dependencies'] ) ? $asset['dependencies'] : array(),
			isset( $asset['version'] ) ? $asset['version'] : TRANSTRIX_VERSION,
			true
		);

		wp_localize_script(
			self::HANDLE,
			'transtrix',
			array(
				'restUrl'          => esc_url_raw( rest_url( Controller::NAMESPACE_V1 ) ),
				'restNonce'        => wp_create_nonce( 'wp_rest' ),
				'slug'             => self::SLUG,
				'textDomain'       => 'transtrix',
				'adminUrl'         => esc_url_raw( admin_url( 'admin.php?page=' . self::SLUG ) ),
				'homeUrl'          => esc_url_raw( home_url( '/' ) ),
				'siteLogo'         => esc_url_raw( (string) wp_get_attachment_image_url( (int) get_theme_mod( 'custom_logo' ), 'thumbnail' ) ),
				'siteName'         => get_bloginfo( 'name' ),
				'logosUrl'         => esc_url_raw( TRANSTRIX_URL . 'assets/admin/logos/' ),
				'wpVersion'        => get_bloginfo( 'version' ),
				'phpVersion'       => PHP_VERSION,
				'version'          => TRANSTRIX_VERSION,
				'maxUpload'        => (int) wp_max_upload_size(),
				'maxChunk'         => Inbox::MAX_CHUNK,
				'maxExecution'     => (int) ini_get( 'max_execution_time' ),
				'canManageOptions' => current_user_can( 'manage_options' ),
			)
		);

		wp_set_script_translations( self::HANDLE, 'transtrix', TRANSTRIX_PATH . 'languages' );

		// The bundle carries Toastify's and Tippy's stylesheets; the app's own
		// styling is Emotion, injected at runtime.
		if ( is_readable( TRANSTRIX_PATH . 'dist/admin.css' ) ) {
			wp_enqueue_style(
				self::HANDLE,
				TRANSTRIX_URL . 'dist/admin.css',
				array(),
				isset( $asset['version'] ) ? $asset['version'] : TRANSTRIX_VERSION
			);
			wp_style_add_data( self::HANDLE, 'rtl', 'replace' );
		}
	}

	/**
	 * Say so when the bundle has not been built, rather than rendering nothing.
	 *
	 * @since 0.1.0
	 *
	 * @return void
	 */
	public function build_notice(): void {
		echo '<div class="notice notice-error"><p>'
			. esc_html__( 'Transtrix: the admin app has not been built. Run "npm install && npm run build" in the plugin directory.', 'transtrix' )
			. '</p></div>';
	}

	/**
	 * Submenu titles, keyed by the hash route they open.
	 *
	 * @since 0.1.0
	 *
	 * @return array<string,string>
	 */
	private function submenus(): array {
		return array(
			''          => __( 'Export', 'transtrix' ),
			'/import'   => __( 'Import', 'transtrix' ),
			'/history'  => __( 'History', 'transtrix' ),
			'/settings' => __( 'Settings', 'transtrix' ),
		);
	}
}
