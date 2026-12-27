<?php
/**
 * Plugin Name:       Transtrix – Site Migration, Import & Export
 * Plugin URI:        https://transtrix.com/
 * Description:       Migrate a whole WordPress site, or move only the pages, posts, trips and products you pick, with their images, categories and links. Works with WP Travel Engine, WooCommerce, Easy Digital Downloads and Advanced Custom Fields.
 * Version:           1.0.0
 * Requires at least: 6.6
 * Requires PHP:      7.4
 * Author:            Aayush Kalikote
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       transtrix
 * Domain Path:       /languages
 *
 * @package Transtrix
 */

defined( 'ABSPATH' ) || exit;

define( 'TRANSTRIX_VERSION', '1.0.0' );
define( 'TRANSTRIX_FILE', __FILE__ );
define( 'TRANSTRIX_PATH', plugin_dir_path( __FILE__ ) );
define( 'TRANSTRIX_URL', plugin_dir_url( __FILE__ ) );

// Define it empty to turn Freemius off, as the Playground blueprint does.
if ( ! defined( 'TRANSTRIX_FREEMIUS_ID' ) ) {
	define( 'TRANSTRIX_FREEMIUS_ID', '49189' );
}

// Composer PSR-4: class Foo_Bar in Transtrix\Baz lives at includes/Baz/Foo_Bar.php.
require_once TRANSTRIX_PATH . 'vendor/autoload.php';

/**
 * The Freemius instance: opt-in usage data and deactivation feedback.
 *
 * @since 1.0.0
 *
 * @return Freemius|null Null when Freemius is turned off.
 */
function transtrix_fs() {
	static $fs = null;

	if ( null === $fs && '' !== TRANSTRIX_FREEMIUS_ID ) {
		$fs = fs_dynamic_init(
			array(
				'id'               => TRANSTRIX_FREEMIUS_ID,
				'slug'             => 'transtrix',
				'type'             => 'plugin',
				'public_key'       => 'pk_e5a3979dc3230ea9d4541b54e0522',
				'is_premium'       => false,
				'has_addons'       => false,
				'has_paid_plans'   => false,
				'is_org_compliant' => true,
				'menu'             => array(
					'slug'    => 'transtrix',
					'account' => false,
					'contact' => false,
					'support' => false,
				),
			)
		);

		// Someone who never opted in must not send their email with feedback by default.
		$fs->add_filter( 'default_to_anonymous_feedback', '__return_true' );

		// Only an administrator can answer the opt-in screen; without this it
		// also replaces the app for an editor, who cannot get past it.
		add_action(
			'admin_menu',
			static function () use ( $fs ) {
				if ( ! current_user_can( 'manage_options' ) ) {
					remove_action( 'admin_menu', array( $fs, '_prepare_admin_menu' ), WP_FS__LOWEST_PRIORITY );
				}
			}
		);
	}

	return $fs;
}

// Now, not on plugins_loaded: that has already fired when WordPress activates the plugin.
transtrix_fs();

/**
 * Boot the plugin once all plugins are loaded, so connectors can hook in.
 *
 * @since 0.1.0
 *
 * @return void
 */
function transtrix_boot() {
	\Transtrix\Plugin::instance()->boot();
}
add_action( 'plugins_loaded', 'transtrix_boot' );

/**
 * Stop the daily cleanup when the plugin is switched off.
 *
 * @since 0.1.0
 *
 * @return void
 */
function transtrix_deactivate() {
	wp_clear_scheduled_hook( 'transtrix_daily_cleanup' );
}
register_deactivation_hook( __FILE__, 'transtrix_deactivate' );
