<?php
/**
 * WordPress accounts that travel with a store's customers.
 *
 * @package Transtrix
 */

namespace Transtrix\Import;

use Transtrix\Reference\Id_Map;
use Transtrix\Result\Report;

defined( 'ABSPATH' ) || exit;

/**
 * Match a customer's account by email, or create it; and undo that safely.
 *
 * An existing account is never changed: the person may already use this site.
 * A staff account with the same email is not this shopper, so nothing is
 * linked to it. Passwords never travel.
 *
 * @since 0.3.0
 */
class Account_Importer {

	/**
	 * The account was created by this import.
	 */
	const CREATED = 'created';

	/**
	 * An existing shopper account was matched.
	 */
	const MATCHED = 'matched';

	/**
	 * Nothing is linked: no email, a staff account, or a failure (reported).
	 */
	const NONE = 'none';

	/**
	 * Match the account by email or create it, mapping `user` old id => new id.
	 *
	 * @since 0.3.0
	 *
	 * @param array<string,mixed> $record  user_email, user_login, display_name, first_name, last_name, user_registered, id.
	 * @param string              $role    Role for a new account, and the only one besides subscriber a match may hold.
	 * @param string              $kind    Restore-point kind for a created account.
	 * @param Id_Map              $map     Id map.
	 * @param Restore_Point       $restore Restore point.
	 * @param Report              $report  Outcome report; gets warnings and failures only.
	 * @return array{status:string,user_id:int}
	 */
	public static function resolve( array $record, string $role, string $kind, Id_Map $map, Restore_Point $restore, Report $report ): array {
		$none   = array(
			'status'  => self::NONE,
			'user_id' => 0,
		);
		$old_id = (int) ( $record['id'] ?? 0 );
		$email  = sanitize_email( (string) ( $record['user_email'] ?? '' ) );

		if ( '' === $email ) {
			return $none;
		}

		$existing = get_user_by( 'email', $email );

		if ( $existing instanceof \WP_User ) {
			// Tying imported orders to an administrator would show them as theirs.
			if ( array() !== array_diff( (array) $existing->roles, array( $role, 'subscriber' ) ) ) {
				$report->add_warning(
					$email,
					__( 'This email belongs to a staff account here, so its orders were imported as guest orders.', 'transtrix' )
				);
				return $none;
			}

			$map->add( 'user', $old_id, (int) $existing->ID );

			return array(
				'status'  => self::MATCHED,
				'user_id' => (int) $existing->ID,
			);
		}

		$login = sanitize_user( (string) ( $record['user_login'] ?? '' ), true );
		$login = '' === $login || username_exists( $login ) ? sanitize_user( strstr( $email, '@', true ) . '-' . wp_generate_password( 4, false, false ), true ) : $login;

		// wp_insert_user() sends no notification. The password is random: hashes
		// do not travel, so the customer sets a new one with "Lost password".
		$user_id = wp_insert_user(
			array(
				'user_login'      => $login,
				'user_email'      => $email,
				'user_pass'       => wp_generate_password( 24 ),
				'display_name'    => (string) ( $record['display_name'] ?? '' ),
				'first_name'      => (string) ( $record['first_name'] ?? '' ),
				'last_name'       => (string) ( $record['last_name'] ?? '' ),
				'user_registered' => (string) ( $record['user_registered'] ?? '' ),
				'role'            => $role,
			)
		);

		if ( is_wp_error( $user_id ) ) {
			$report->add_failure( $email, $user_id->get_error_message() );
			return $none;
		}

		$restore->record_created_object( $kind, (int) $user_id );
		$map->add( 'user', $old_id, (int) $user_id );

		return array(
			'status'  => self::CREATED,
			'user_id' => (int) $user_id,
		);
	}

	/**
	 * The account fields resolve() reads, from a user on the source site.
	 *
	 * @since 0.3.0
	 *
	 * @param int $user_id User id.
	 * @return array<string,mixed>|null Null when the user is gone.
	 */
	public static function export( int $user_id ): ?array {
		$user = get_userdata( $user_id );

		if ( ! $user instanceof \WP_User ) {
			return null;
		}

		return array(
			'id'              => $user_id,
			'user_login'      => $user->user_login,
			'user_email'      => $user->user_email,
			'display_name'    => $user->display_name,
			'first_name'      => $user->first_name,
			'last_name'       => $user->last_name,
			'user_registered' => $user->user_registered,
		);
	}

	/**
	 * Delete accounts an import created, unless they have a life of their own.
	 *
	 * Kept once the account has a new role, content they wrote, or an order
	 * placed since the import: deleting it would take that with it.
	 *
	 * @since 0.3.0
	 *
	 * @param int[]    $ids        Account ids, newest first.
	 * @param string   $role       The role the import gave them.
	 * @param callable $has_orders (int $user_id) => bool.
	 * @return int How many were deleted.
	 */
	public static function rollback( array $ids, string $role, callable $has_orders ): int {
		require_once ABSPATH . 'wp-admin/includes/user.php';

		$deleted = 0;

		foreach ( $ids as $id ) {
			$user = get_userdata( (int) $id );

			if ( ! $user instanceof \WP_User || array( $role ) !== array_values( (array) $user->roles )
				|| count_user_posts( (int) $id, get_post_types(), false ) > 0 || $has_orders( (int) $id ) ) {
				continue;
			}

			if ( wp_delete_user( (int) $id ) ) {
				++$deleted;
			}
		}

		return $deleted;
	}
}
