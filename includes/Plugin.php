<?php
/**
 * Plugin boot sequence.
 *
 * @package Transtrix
 */

namespace Transtrix;

use Transtrix\Admin\Admin_Page;
use Transtrix\Admin\Deactivation_Form;
use Transtrix\Contracts\Module;
use Transtrix\Fullsite\Full_Site_Restorer;
use Transtrix\Fullsite\Tasks;
use Transtrix\Import\Restore_Point;
use Transtrix\Cli\Cli_Command;
use Transtrix\Package\Package_Reader;
use Transtrix\Package\Package_Store;
use Transtrix\Rest\Controllers;
use Transtrix\Runner\Job_Store;
use Transtrix\Registry\Module_Registry;
use Transtrix\Transport\Connection_Key;
use Transtrix\Transport\Inbox;

defined( 'ABSPATH' ) || exit;

/**
 * Wires the plugin together.
 *
 * Deliberately not a service container: with three collaborators, a container
 * is a hash map with ceremony. It becomes one the phase a third consumer needs
 * to resolve something it did not construct.
 *
 * @since 0.1.0
 */
final class Plugin {

	/**
	 * Daily cleanup event.
	 */
	const CRON_HOOK = 'transtrix_daily_cleanup';

	/**
	 * Singleton instance.
	 *
	 * @var Plugin|null
	 */
	private static $instance = null;

	/**
	 * The module registry.
	 *
	 * @var Module_Registry
	 */
	private $modules;

	/**
	 * Constructor.
	 *
	 * @since 0.1.0
	 */
	private function __construct() {
		$this->modules = new Module_Registry();
	}

	/**
	 * The shared instance.
	 *
	 * @since 0.1.0
	 *
	 * @return Plugin
	 */
	public static function instance(): Plugin {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}

		return self::$instance;
	}

	/**
	 * Hook everything up.
	 *
	 * @since 0.1.0
	 * @since 1.0.0 Styles the deactivation form.
	 *
	 * @return void
	 */
	public function boot(): void {
		$this->discover_modules();

		/**
		 * Fires after auto-discovery so third parties can register their own.
		 *
		 * @param Module_Registry $modules The module registry.
		 */
		do_action( 'transtrix_register_modules', $this->modules );

		if ( defined( 'WP_CLI' ) && WP_CLI ) {
			\WP_CLI::add_command( 'transtrix', Cli_Command::class );
		}

		add_action( 'rest_api_init', array( $this, 'register_routes' ) );

		add_action( self::CRON_HOOK, array( $this, 'collect_garbage' ) );

		if ( ! wp_next_scheduled( self::CRON_HOOK ) ) {
			wp_schedule_event( time() + HOUR_IN_SECONDS, 'daily', self::CRON_HOOK );
		}

		if ( is_admin() ) {
			( new Admin_Page() )->register();

			$fs = transtrix_fs();

			if ( null !== $fs ) {
				( new Deactivation_Form() )->register( $fs );
			}
		}
	}

	/**
	 * Daily sweep: stalled runs, old full-site packages, stray package files.
	 *
	 * Stalled runs are also failed whenever History is read, so the list never
	 * shows a run as 'running' after its tab went away.
	 *
	 * @since 0.1.0
	 * @since 1.0.0 Clears an expired connection key.
	 *
	 * @return void
	 */
	public function collect_garbage(): void {
		Job_Store::collect_garbage( array( Tasks::class, 'for_job' ) );

		// Staging a restore left behind when its job was failed before anything
		// could clean it: temp tables and -transtrix-new folders, never the site.
		$restoring = array_filter(
			Job_Store::recent( Job_Store::LIMIT ),
			static function ( $record ) {
				return 'full-site-restore' === ( $record['task'] ?? '' ) && ! in_array( $record['status'], Job_Store::TERMINAL, true );
			}
		);

		if ( ! $restoring ) {
			( new Full_Site_Restorer( '' ) )->cleanup( array() );
		}
		Restore_Point::expire( (int) Settings::get( 'restore_retention_days' ) );
		Job_Store::prune_full_site( (int) Settings::get( 'full_site_packages' ) );

		// A key nobody used: drop it, and anything it was half way through carrying.
		$expired = Connection_Key::expired();

		if ( null !== $expired ) {
			if ( '' !== (string) ( $expired['upload_id'] ?? '' ) ) {
				Inbox::discard( (string) $expired['upload_id'] );
				Job_Store::fail_upload( (string) $expired['upload_id'], __( 'The connection key expired before the other site finished sending.', 'transtrix' ) );
			}

			Connection_Key::forget();
		}

		Package_Store::sweep_parts();
		Package_Reader::sweep_stale();
		Package_Store::sweep_unused( Job_Store::package_ids() );
	}

	/**
	 * Register the REST surface the admin app consumes.
	 *
	 * The engine's only server contract (invariant A9): every controller is a
	 * thin adapter over an engine call WP-CLI can make too.
	 *
	 * @since 0.1.0
	 * @since 1.0.0 Registers the Receive and Send controllers.
	 *
	 * @return void
	 */
	public function register_routes(): void {
		$controllers = array(
			new Controllers\Modules(),
			new Controllers\Objects(),
			new Controllers\Export(),
			new Controllers\Import(),
			new Controllers\Jobs(),
			new Controllers\History(),
			new Controllers\Settings(),
			new Controllers\Fullsite(),
			new Controllers\Receive(),
			new Controllers\Send(),
		);

		foreach ( $controllers as $controller ) {
			$controller->register_routes();
		}
	}

	/**
	 * The module registry.
	 *
	 * @since 0.1.0
	 *
	 * @return Module_Registry
	 */
	public function modules(): Module_Registry {
		return $this->modules;
	}

	/**
	 * Register every module shipped under includes/Modules.
	 *
	 * A module is any class extending Contracts\Module that lives at
	 * includes/Modules/<Dir>/<Name>_Module.php. Dropping a directory in is the
	 * whole installation step; the registry filters out the unavailable ones.
	 *
	 * @since 0.1.0
	 *
	 * @return void
	 */
	private function discover_modules(): void {
		$files = glob( TRANSTRIX_PATH . 'includes/Modules/*/*_Module.php' );

		foreach ( (array) $files as $file ) {
			$relative = substr( $file, strlen( TRANSTRIX_PATH . 'includes/' ), -4 );
			$class    = 'Transtrix\\' . str_replace( '/', '\\', $relative );

			if ( ! class_exists( $class ) || ! is_subclass_of( $class, Module::class ) ) {
				continue;
			}

			$this->modules->register( new $class() );
		}
	}
}
