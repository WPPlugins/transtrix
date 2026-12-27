<?php
/**
 * The WP Travel Engine connector.
 *
 * @package Transtrix
 */

namespace Transtrix\Modules\WPTravelEngine;

use Transtrix\Contracts\Module;
use Transtrix\Import\Restore_Point;
use Transtrix\Reference\Id_Map;
use Transtrix\Result\Report;
use Transtrix\Runner\Job;
use Transtrix\Runner\Object_Query;

defined( 'ABSPATH' ) || exit;

/**
 * Trips, packages, coupons and extra services.
 *
 * Data, not code (invariant A1). If this class ever needs logic, the engine is
 * missing a capability — that is the whole point of this connector existing
 * before the harder WooCommerce one.
 *
 * @since 0.1.0
 */
class WPTravelEngine_Module extends Module {

	/**
	 * Post types that are never exported.
	 *
	 * A Stripe order belongs to the source site's Stripe account; the booking
	 * and payment that record it travel instead.
	 */
	const TRANSACTIONAL = array( 'stripe_order' );

	/**
	 * Bookings and the people and money attached to them.
	 *
	 * Offered as their own content types, ticked by default and untickable,
	 * so a site owner moving a whole business brings its history and one
	 * copying a catalogue to a staging site leaves it behind. Invariant A6 was
	 * amended for this: transactional data moves only as a visible, untickable
	 * choice, and an import never emails anyone or charges anything.
	 */
	const BOOKINGS = array( 'booking', 'customer', 'wte-payments', 'enquiry' );

	/**
	 * Restore-point kind: a new booking whose seats were added to a trip.
	 */
	const KIND_SEATS = 'wte_seats';

	/**
	 * Meta keys that are never exported.
	 *
	 * The same invariant as TRANSACTIONAL, reaching the data that hides on a
	 * trip rather than in a post type of its own. Three kinds live here:
	 *
	 * - People. The waitlist stores a named person's email address, phone
	 *   number and a live access token against the trip they waited for.
	 * - Bookings. Inventory buckets and sold seats are booking ids and booking
	 *   counts wearing a trip's meta key. When bookings travel, the inventory
	 *   is rebuilt from them on the target instead (see import_payload()).
	 * - Account-bound ids. A Stripe product belongs to the source site's
	 *   Stripe account; copying it points the new site at someone else's. The
	 *   WooCommerce product a trip books through is the same on this site.
	 *
	 * A cache key is here because a stale one is worse than none on a site
	 * whose bookings it was never built from.
	 */
	const TRANSACTIONAL_META = array(
		'wptravelengine_waitlist_entries',
		'wptravelengine_custom_booking',
		'_booking_inventory',
		'wte_fsd_booked_seats',
		'_wptravelengine_fsd_bookable_months_cache',
		'stripe_product_id',
		'wc_product_id',
	);

	/**
	 * Module id.
	 *
	 * @since 0.1.0
	 *
	 * @return string
	 */
	public function id(): string {
		return 'wptravelengine';
	}

	/**
	 * Human label.
	 *
	 * @since 0.1.0
	 *
	 * @return string
	 */
	public function label(): string {
		return __( 'WP Travel Engine', 'transtrix' );
	}

	/**
	 * Whether WP Travel Engine is active.
	 *
	 * Checks the plugin's own constant rather than post_type_exists( 'trip' ):
	 * modules register on plugins_loaded, and WP Travel Engine does not register
	 * its post types until init, so a post-type check is always false here.
	 *
	 * @since 0.1.0
	 *
	 * @return bool
	 */
	public function is_available(): bool {
		return defined( 'WP_TRAVEL_ENGINE_VERSION' ) || class_exists( '\\WPTravelEngine\\Plugin' );
	}

	/**
	 * Card subtitle, with the installed version when the plugin exposes one.
	 *
	 * @since 0.1.0
	 *
	 * @return string
	 */
	public function source(): string {
		return defined( 'WP_TRAVEL_ENGINE_VERSION' )
			/* translators: %s: WP Travel Engine version. */
			? sprintf( __( 'WP Travel Engine v%s', 'transtrix' ), WP_TRAVEL_ENGINE_VERSION )
			: __( 'WP Travel Engine', 'transtrix' );
	}

	/**
	 * Card description.
	 *
	 * @since 0.1.0
	 *
	 * @return string
	 */
	public function description(): string {
		return __( 'Trips and their packages, coupons and extra services, with destinations, activities, trip types and difficulty levels. Bookings, customers, payments and enquiries can come too.', 'transtrix' );
	}

	/**
	 * Content post types.
	 *
	 * @since 0.1.0
	 *
	 * @return string[]
	 */
	public function post_types(): array {
		$types = array_merge( array( 'trip', 'trip-packages', 'wte-coupon' ), self::BOOKINGS );

		// Extra Services is a separate addon; its catalogue travels with trips
		// because trip settings reference it.
		if ( post_type_exists( 'wte-services' ) ) {
			$types[] = 'wte-services';
		}

		// Accommodation addon: trip rooms are posts of their own.
		if ( post_type_exists( 'accommodation' ) ) {
			$types[] = 'accommodation';
		}

		return array_values( array_diff( $types, $this->excluded_post_types() ) );
	}

	/**
	 * Packages are children of a trip, not a thing anyone exports on its own.
	 *
	 * They still travel: trip meta references them (packages_ids,
	 * primary_package) and the exporter follows those hints.
	 *
	 * @since 0.1.0
	 *
	 * @return string[]
	 */
	public function dependent_post_types(): array {
		return array( 'trip-packages' );
	}

	/**
	 * Every booking is titled "booking", a payment "Payment", and packages after their duration.
	 *
	 * A customer is titled with their email address, which does identify them.
	 *
	 * @since 1.0.0
	 *
	 * @return string[]
	 */
	public function generic_slug_types(): array {
		return array( 'booking', 'wte-payments', 'enquiry', 'trip-packages' );
	}

	/**
	 * Services and rooms a trip references travel with it.
	 *
	 * @since 0.1.0
	 *
	 * @return string[]
	 */
	public function followed_post_types(): array {
		return array_values( array_intersect( $this->post_types(), array( 'trip-packages', 'wte-services', 'accommodation' ) ) );
	}

	/**
	 * Global definitions trip meta is keyed by.
	 *
	 * - trip_facts: a trip's facts are keyed by the global fact's id, and
	 *   shown only while the global label at that id still matches.
	 * - trip_tabs: custom tab titles and content are keyed by tab id.
	 * - wte_advance_itinerary: sleep modes and itinerary info icons.
	 *
	 * @since 0.1.0
	 *
	 * @return array<string,string[]>
	 */
	public function shared_settings(): array {
		return array(
			'wp_travel_engine_settings' => array( 'trip_facts', 'trip_tabs', 'wte_advance_itinerary' ),
		);
	}

	/**
	 * Never exported.
	 *
	 * @since 0.1.0
	 *
	 * @return string[]
	 */
	public function excluded_post_types(): array {
		return self::TRANSACTIONAL;
	}

	/**
	 * Meta keys that must never leave the site.
	 *
	 * @since 0.1.0
	 *
	 * @return string[]
	 */
	public function excluded_meta_keys(): array {
		return self::TRANSACTIONAL_META;
	}

	/**
	 * Taxonomies, including the ones registered at runtime.
	 *
	 * @since 0.1.0
	 *
	 * @return string[]
	 */
	public function taxonomies(): array {
		$taxonomies = array(
			'destination',
			'activities',
			'trip_types',
			'difficulty',
			'trip_tag',
			'trip-packages-categories',
		);

		return array_values( array_unique( array_merge( $taxonomies, $this->custom_filter_taxonomies() ) ) );
	}

	/**
	 * Term meta that points at an image: the picture on a destination, activity or trip type.
	 *
	 * @since 1.0.0
	 *
	 * @return array<string,string>
	 */
	public function term_reference_hints(): array {
		return array( 'category-image-id' => 'attachment' );
	}

	/**
	 * Reference hints.
	 *
	 * @since 0.1.0
	 *
	 * @return array<string,string>
	 */
	public function reference_hints(): array {
		return WPTravelEngine_Hints::all();
	}

	/**
	 * Readable names for types this module owns, for when its plugin is inactive.
	 *
	 * @since 1.0.0
	 *
	 * @return array<string,string>
	 */
	public function type_names(): array {
		return array(
			'trip'          => __( 'Trips', 'transtrix' ),
			'trip-packages' => __( 'Trip packages', 'transtrix' ),
			'wte-coupon'    => __( 'Coupons', 'transtrix' ),
			'booking'       => __( 'Bookings', 'transtrix' ),
			'customer'      => __( 'Customers', 'transtrix' ),
			'wte-payments'  => __( 'Payments', 'transtrix' ),
			'enquiry'       => __( 'Enquiries', 'transtrix' ),
			'destination'   => __( 'Destinations', 'transtrix' ),
			'activities'    => __( 'Activities', 'transtrix' ),
			'trip_types'    => __( 'Trip types', 'transtrix' ),
		);
	}

	/**
	 * Counts for the module card.
	 *
	 * @since 0.1.0
	 * @since 1.0.0 Counts every status export includes.
	 *
	 * @return array<string,int>
	 */
	public function counts(): array {
		$counts = array();

		foreach ( $this->post_types() as $post_type ) {
			$counts[ $post_type ] = Object_Query::count( $post_type );
		}

		foreach ( $this->taxonomies() as $taxonomy ) {
			if ( ! taxonomy_exists( $taxonomy ) ) {
				continue;
			}

			$total = wp_count_terms(
				array(
					'taxonomy'   => $taxonomy,
					'hide_empty' => false,
				)
			);

			$counts[ $taxonomy ] = is_wp_error( $total ) ? 0 : (int) $total;
		}

		return $counts;
	}

	/**
	 * Taxonomies WP Travel Engine registers from the wte_custom_filters option.
	 *
	 * The option is the source of truth, so a site with three custom filters
	 * exports three more taxonomies without this class knowing their names.
	 *
	 * @since 0.1.0
	 *
	 * @return string[]
	 */
	private function custom_filter_taxonomies(): array {
		$filters = get_option( 'wte_custom_filters' );

		if ( ! is_array( $filters ) ) {
			return array();
		}

		$slugs = array();

		foreach ( $filters as $key => $filter ) {
			$slug = is_array( $filter ) && ! empty( $filter['slug'] ) ? (string) $filter['slug'] : (string) $key;

			if ( '' !== $slug ) {
				$slugs[] = $slug;
			}
		}

		return $slugs;
	}

	/**
	 * Finish imported bookings once every id is known.
	 *
	 * A booking's cart key is `cart_{trip}_{package}_{date}_{time}`. It indexes
	 * order_trips and reappears as `_prev_cart_key` and `_cart_item_object.id`,
	 * and the trip's seat inventory is keyed by it. The ids inside a string are
	 * out of a hint's reach, so they are rewritten here against the complete
	 * map; then WP Travel Engine's own Inventory rebuilds the seats sold.
	 *
	 * @since 0.1.0
	 *
	 * @param Job                 $job     The import job.
	 * @param array<string,mixed> $payload Unused: bookings travel as posts.
	 * @param Id_Map              $map     Complete id map.
	 * @param Restore_Point       $restore Where seats sold for new bookings are recorded, so an undo can release them.
	 * @param Report              $report  Unused.
	 * @return void
	 */
	public function import_payload( Job $job, array $payload, Id_Map $map, Restore_Point $restore, Report $report ): void {
		unset( $payload, $report );

		$created = $restore->created_posts();

		$rekey = static function ( $key ) use ( $map ) {
			if ( ! is_string( $key ) || 1 !== preg_match( '/^cart_(\d+)_(\d+)_(.*)$/', $key, $m ) ) {
				return $key;
			}

			$trip    = $map->get( 'post', (int) $m[1] );
			$package = $map->get( 'post', (int) $m[2] );

			return 'cart_' . ( null === $trip ? $m[1] : $trip ) . '_' . ( null === $package ? $m[2] : $package ) . '_' . $m[3];
		};

		foreach ( (array) $job->get_state( 'imported_ids', array() ) as $post_id ) {
			$post_id = (int) $post_id;

			if ( 'booking' !== get_post_type( $post_id ) ) {
				continue;
			}

			$items = get_post_meta( $post_id, 'order_trips', true );

			$rekeyed = array();

			if ( is_array( $items ) ) {
				foreach ( $items as $key => $item ) {
					if ( is_array( $item ) ) {
						if ( isset( $item['_prev_cart_key'] ) ) {
							$item['_prev_cart_key'] = $rekey( $item['_prev_cart_key'] );
						}

						if ( isset( $item['_cart_item_object']['id'] ) ) {
							$item['_cart_item_object']['id'] = $rekey( $item['_cart_item_object']['id'] );
						}
					}

					$rekeyed[ $rekey( $key ) ] = $item;
				}

				update_post_meta( $post_id, 'order_trips', wp_slash( $rekeyed ) );
			}

			$cart = get_post_meta( $post_id, 'cart_info', true );

			if ( is_array( $cart ) && isset( $cart['items'] ) && is_array( $cart['items'] ) ) {
				foreach ( $cart['items'] as $index => $item ) {
					if ( is_array( $item ) && isset( $item['id'] ) ) {
						$cart['items'][ $index ]['id'] = $rekey( $item['id'] );
					}
				}

				update_post_meta( $post_id, 'cart_info', wp_slash( $cart ) );
			}

			if ( 'publish' === get_post_status( $post_id ) && class_exists( '\\WPTravelEngine\\Core\\Booking\\Inventory' ) && is_array( $items ) ) {
				foreach ( $rekeyed as $item ) {
					$trip_id = is_array( $item ) ? (int) ( $item['ID'] ?? 0 ) : 0;

					if ( $trip_id > 0 ) {
						( new \WPTravelEngine\Core\Booking\Inventory( $trip_id ) )->update_inventory_by_booking( get_post( $post_id ) );

						// Only bookings this import created: an updated booking's
						// seats were sold before the import and stay sold after undo.
						if ( in_array( $post_id, $created, true ) ) {
							$restore->record_created_object( self::KIND_SEATS, $post_id );
						}
						break;
					}
				}
			}
		}
	}

	/**
	 * Give back the seats imported bookings took, before the bookings go.
	 *
	 * WP Travel Engine keeps sold seats per booking id on the trip and does not
	 * release them when a booking is deleted, so without this an undone import
	 * leaves its trips looking fuller than they are.
	 *
	 * @since 0.1.0
	 *
	 * @param string $kind Restore-point kind.
	 * @param int[]  $ids  Booking ids.
	 * @return int How many bookings had seats released.
	 */
	public function rollback_objects( string $kind, array $ids ): int {
		if ( self::KIND_SEATS !== $kind || ! class_exists( '\\WPTravelEngine\\Core\\Booking\\Inventory' ) ) {
			return 0;
		}

		$released = 0;

		foreach ( $ids as $booking_id ) {
			$items = get_post_meta( (int) $booking_id, 'order_trips', true );

			if ( ! is_array( $items ) ) {
				continue;
			}

			foreach ( $items as $cart_key => $item ) {
				$trip_id = is_array( $item ) ? (int) ( $item['ID'] ?? 0 ) : 0;

				if ( $trip_id > 0 ) {
					( new \WPTravelEngine\Core\Booking\Inventory( $trip_id ) )->update_pax( (string) $cart_key, 0, $trip_id, (int) $booking_id );
				}
			}

			++$released;
		}

		return $released;
	}
}
