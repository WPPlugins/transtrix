<?php
/**
 * Plugin Name:       Transtrix – Site Migration, Import & Export
 * Plugin URI:        https://transtrix.com/
 * Description:       Migrate a whole WordPress site, or move only the pages, posts, trips and products you pick, with their images, categories and links. Works with WP Travel Engine and WooCommerce.
 * Version:           0.4.0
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

define( 'TRANSTRIX_VERSION', '0.4.0' );
define( 'TRANSTRIX_FILE', __FILE__ );
define( 'TRANSTRIX_PATH', plugin_dir_path( __FILE__ ) );
define( 'TRANSTRIX_URL', plugin_dir_url( __FILE__ ) );

// Composer PSR-4: class Foo_Bar in Transtrix\Baz lives at includes/Baz/Foo_Bar.php.
require_once TRANSTRIX_PATH . 'vendor/autoload.php';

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
