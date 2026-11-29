<?php
/**
 * Module registry.
 *
 * @package Transtrix
 */

namespace Transtrix\Registry;

use Transtrix\Contracts\Module;

defined( 'ABSPATH' ) || exit;

/**
 * Registers, lists and detects modules.
 *
 * @since 0.1.0
 */
class Module_Registry {

	/**
	 * Registered modules, keyed by module id.
	 *
	 * @var array<string,Module>
	 */
	private $modules = array();

	/**
	 * Register a module. A later registration of the same id replaces the earlier one.
	 *
	 * @since 0.1.0
	 *
	 * @param Module $module The module.
	 * @return void
	 */
	public function register( Module $module ): void {
		$this->modules[ $module->id() ] = $module;
	}

	/**
	 * Fetch one module by id.
	 *
	 * @since 0.1.0
	 *
	 * @param string $id Module id.
	 * @return Module|null
	 */
	public function get( string $id ): ?Module {
		return isset( $this->modules[ $id ] ) ? $this->modules[ $id ] : null;
	}

	/**
	 * All registered modules, available or not.
	 *
	 * @since 0.1.0
	 *
	 * @return array<string,Module>
	 */
	public function all(): array {
		return $this->modules;
	}

	/**
	 * Every available module's hints for meta on other modules' posts.
	 *
	 * @since 0.4.0
	 *
	 * @return array<string,string>
	 */
	public function global_reference_hints(): array {
		$hints = array();

		foreach ( $this->available() as $module ) {
			$hints += $module->global_reference_hints();
		}

		return $hints;
	}

	/**
	 * Only the modules whose source plugin is active.
	 *
	 * @since 0.1.0
	 *
	 * @return array<string,Module>
	 */
	public function available(): array {
		return array_filter(
			$this->modules,
			static function ( Module $module ) {
				return $module->is_available();
			}
		);
	}
}
