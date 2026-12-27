<?php
/**
 * Transtrix's look for the Freemius deactivation form.
 *
 * @package Transtrix
 */

namespace Transtrix\Admin;

defined( 'ABSPATH' ) || exit;

/**
 * Styles the form Freemius prints on the Plugins screen.
 *
 * Every Freemius plugin prints the same markup there, with nothing in it that
 * names the plugin. The reasons are ours to filter, so they carry the mark
 * deactivate.js finds our form by.
 *
 * @since 1.0.0
 */
class Deactivation_Form {

	/**
	 * Script and style handle.
	 */
	const HANDLE = 'transtrix-deactivate';

	/**
	 * Hook the form up.
	 *
	 * @param \Freemius $fs Our Freemius instance.
	 * @return void
	 */
	public function register( \Freemius $fs ): void {
		$fs->add_filter( 'uninstall_reasons', array( $this, 'mark_reasons' ) );
		add_action( 'admin_enqueue_scripts', array( $this, 'enqueue' ) );
	}

	/**
	 * Wrap each reason in the class the script looks for.
	 *
	 * @param array<string,array<int,array<string,mixed>>> $reasons Reasons, keyed by type of user.
	 * @return array<string,array<int,array<string,mixed>>>
	 */
	public function mark_reasons( array $reasons ): array {
		foreach ( $reasons as $user_type => $list ) {
			foreach ( $list as $index => $reason ) {
				$reasons[ $user_type ][ $index ]['text'] = '<span class="transtrix-reason">' . $reason['text'] . '</span>';
			}
		}

		return $reasons;
	}

	/**
	 * Load the styling and our wording on the Plugins screen.
	 *
	 * @param string $hook_suffix Current admin page.
	 * @return void
	 */
	public function enqueue( string $hook_suffix ): void {
		if ( 'plugins.php' !== $hook_suffix ) {
			return;
		}

		wp_enqueue_style( self::HANDLE, TRANSTRIX_URL . 'assets/admin/deactivate.css', array(), TRANSTRIX_VERSION );
		wp_enqueue_script( self::HANDLE, TRANSTRIX_URL . 'assets/admin/deactivate.js', array(), TRANSTRIX_VERSION, true );
		wp_localize_script( self::HANDLE, 'transtrixDeactivate', array( 'close' => __( 'Close', 'transtrix' ) ) );

		fs_override_i18n(
			array(
				'quick-feedback'                   => __( 'Before you deactivate Transtrix', 'transtrix' ),
				// Freemius adds the colon.
				'deactivation-share-reason'        => __( 'If you have a moment, tell us why', 'transtrix' ),
				'skip-and-x'                       => __( 'Skip and deactivate', 'transtrix' ),
				'deactivation-modal-button-submit' => __( 'Send and deactivate', 'transtrix' ),
				'snooze-modal-button-submit'       => __( 'Snooze and deactivate', 'transtrix' ),
			),
			'transtrix'
		);
	}
}
