<?php
/**
 * GET and POST /settings.
 *
 * @package Transtrix
 */

namespace Transtrix\Rest\Controllers;

use Transtrix\Import\Conflict_Resolver;
use Transtrix\Package\Package_Store;
use Transtrix\Runner\Job_Store;
use Transtrix\Settings as Plugin_Settings;
use Transtrix\Transport\Connection_Key;
use WP_REST_Request;

defined( 'ABSPATH' ) || exit;

/**
 * The settings screen's contract.
 *
 * @since 0.1.0
 */
class Settings extends Controller {

	/**
	 * Register routes.
	 *
	 * @since 0.1.0
	 *
	 * @return void
	 */
	public function register_routes(): void {
		register_rest_route(
			self::NAMESPACE_V1,
			'/settings',
			array(
				array(
					'methods'             => 'GET',
					'callback'            => array( $this, 'get_settings' ),
					'permission_callback' => array( $this, 'admin_permission_check' ),
					'args'                => array(),
				),
				array(
					'methods'             => 'POST',
					'callback'            => array( $this, 'update_settings' ),
					'permission_callback' => array( $this, 'admin_permission_check' ),
					'args'                => $this->schema(),
				),
			)
		);
	}

	/**
	 * Current settings, plus the read-only facts the screen shows.
	 *
	 * @since 0.1.0
	 *
	 * @return \WP_REST_Response
	 */
	public function get_settings() {
		return rest_ensure_response( $this->prepare( Plugin_Settings::all() ) );
	}

	/**
	 * Write settings.
	 *
	 * @since 0.1.0
	 *
	 * @param WP_REST_Request $request The request.
	 * @return \WP_REST_Response
	 */
	public function update_settings( WP_REST_Request $request ) {
		$incoming = array();

		foreach ( array_keys( $this->schema() ) as $key ) {
			if ( null !== $request->get_param( $key ) ) {
				$incoming[ $key ] = $request->get_param( $key );
			}
		}

		return rest_ensure_response( $this->prepare( Plugin_Settings::update( $incoming ) ) );
	}

	/**
	 * Settings plus the package directory, which is reported and never set.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $settings Stored settings.
	 * @return array<string,mixed>
	 */
	private function prepare( array $settings ): array {
		$dir = Package_Store::dir();

		// Shown from the WordPress root down; the server path above it is noise to the user.
		$settings['package_dir'] = is_wp_error( $dir ) ? '' : str_replace( wp_normalize_path( ABSPATH ), '', wp_normalize_path( $dir ) );

		return $settings;
	}

	/**
	 * The writable settings, as a REST args schema.
	 *
	 * @since 0.1.0
	 * @since 1.0.0 Adds the sending and receiving settings.
	 *
	 * @return array<string,array<string,mixed>>
	 */
	private function schema(): array {
		return array(
			'default_conflict'       => array(
				'description'       => __( 'What to do when content already exists.', 'transtrix' ),
				'type'              => 'string',
				'enum'              => Conflict_Resolver::strategies(),
				'sanitize_callback' => 'sanitize_key',
				'validate_callback' => static function ( $value ) {
					return in_array( (string) $value, Conflict_Resolver::strategies(), true );
				},
			),
			'restore_retention_days' => array(
				'description'       => __( 'How long restore points are kept.', 'transtrix' ),
				'type'              => 'integer',
				'sanitize_callback' => 'absint',
				'validate_callback' => static function ( $value ) {
					return (int) $value >= 1 && (int) $value <= 365;
				},
			),
			'full_site_packages'     => array(
				'description'       => __( 'How many entire-site packages are kept.', 'transtrix' ),
				'type'              => 'integer',
				'sanitize_callback' => 'absint',
				'validate_callback' => static function ( $value ) {
					return (int) $value >= 1 && (int) $value <= Job_Store::LIMIT;
				},
			),
			'capability'             => array(
				'description'       => __( 'Capability a user needs to import or export.', 'transtrix' ),
				'type'              => 'string',
				'enum'              => Plugin_Settings::CAPABILITIES,
				'sanitize_callback' => 'sanitize_key',
				'validate_callback' => static function ( $value ) {
					return in_array( (string) $value, Plugin_Settings::CAPABILITIES, true );
				},
			),
			'delete_on_uninstall'    => array(
				'description'       => __( 'Delete packages, reports and restore points on uninstall.', 'transtrix' ),
				'type'              => 'boolean',
				'sanitize_callback' => 'rest_sanitize_boolean',
				'validate_callback' => static function ( $value ) {
					return is_bool( rest_sanitize_boolean( $value ) );
				},
			),
			'send_default'           => array(
				'description'       => __( 'Whether an export starts on sending to another site or on building a package file.', 'transtrix' ),
				'type'              => 'string',
				'enum'              => array( 'site', 'file' ),
				'sanitize_callback' => 'sanitize_key',
				'validate_callback' => static function ( $value ) {
					return in_array( (string) $value, array( 'site', 'file' ), true );
				},
			),
			'key_lifetime_minutes'   => array(
				'description'       => __( 'How long a connection key works, in minutes. Zero never expires.', 'transtrix' ),
				'type'              => 'integer',
				'enum'              => Connection_Key::LIFETIMES,
				'sanitize_callback' => 'absint',
				'validate_callback' => static function ( $value ) {
					return in_array( (int) $value, Connection_Key::LIFETIMES, true );
				},
			),
			'allow_receive'          => array(
				'description'       => __( 'Whether another site may send packages to this one.', 'transtrix' ),
				'type'              => 'boolean',
				'sanitize_callback' => 'rest_sanitize_boolean',
				'validate_callback' => static function ( $value ) {
					return is_bool( rest_sanitize_boolean( $value ) );
				},
			),
			'auto_import'            => array(
				'description'       => __( 'Whether what another site sends is imported as soon as it arrives.', 'transtrix' ),
				'type'              => 'boolean',
				'sanitize_callback' => 'rest_sanitize_boolean',
				'validate_callback' => static function ( $value ) {
					return is_bool( rest_sanitize_boolean( $value ) );
				},
			),
		);
	}
}
