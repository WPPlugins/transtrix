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
	 * @param Module $module The module.
	 * @return void
	 */
	public function register( Module $module ): void {
		$this->modules[ $module->id() ] = $module;
	}

	/**
	 * Fetch one module by id.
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
	 * @return array<string,Module>
	 */
	public function all(): array {
		return $this->modules;
	}

	/**
	 * Only the modules whose source plugin is active.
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
