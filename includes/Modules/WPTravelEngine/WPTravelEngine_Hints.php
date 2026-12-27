<?php
/**
 * Where WP Travel Engine keeps its references.
 *
 * @package Transtrix
 */

namespace Transtrix\Modules\WPTravelEngine;

defined( 'ABSPATH' ) || exit;

/**
 * The reference map, and nothing else.
 *
 * Every entry here was read off the plugin and confirmed against a real row.
 * Most of these live inside larger meta arrays that also hold prices, dates and
 * limits, which is why the keys carry paths: hinting the whole array would send
 * a coupon's discount value through the id map.
 *
 * @since 0.1.0
 */
class WPTravelEngine_Hints {

	/**
	 * Meta key (optionally with a path) => reference type.
	 *
	 * @since 0.1.0
	 *
	 * @return array<string,string>
	 */
	public static function all(): array {
		return array(
			// Trips.
			'_thumbnail_id'                                => 'attachment',
			// `{ enable: '1', 0: 12, 1: 15 }`: the flag is a numeric string, so
			// only the integer keys are ids (see Hint_Path::INDEXED).
			'wpte_gallery_id.#'                            => 'attachment',
			// Per itinerary day: `itinerary_image => { 1 => { 1 => '2927' } }`.
			'wte_advanced_itinerary.advanced_itinerary.itinerary_image.*.*' => 'attachment',
			'wte_file_downloads.file_downloads.wte_files_downloadable.*' => 'attachment',
			// WPML's own record of the media a translation uses.
			'referenced_media_ids'                         => 'attachment[]',
			'copied_media_ids'                             => 'attachment[]',
			'packages_ids'                                 => 'post[]',
			'primary_package'                              => 'post',

			// Accommodation addon: rooms are `accommodation` posts, and the
			// trip copies each room's images into its own meta.
			'default_rooms.*.id'                           => 'post',
			'default_rooms.*.images.*.id'                  => 'attachment',
			'upgraded_rooms.*.id'                          => 'post',
			'upgraded_rooms.*.room_types.*'                => 'post',

			// Extra Services scheduler: keyed by service post id.
			'wptravelengine_extra_services_scheduler.{}'   => 'post',

			// An Extra Service's own images: one cover, one per option.
			'wte_services.service_image'                   => 'attachment',
			'wte_services.images.*'                        => 'attachment',

			// Packages point back at their trip.
			'trip_ID'                                      => 'post',

			// Each departure date prices itself per pricing category too.
			'package-dates.*.conditional_price.*.id'       => 'term:trip-packages-categories',

			// Coupons: the ids sit two levels down, next to coupon_value and
			// coupon_limit_number, which must never be touched.
			'wp_travel_engine_coupon_metas.restriction.restricted_trips' => 'post[]!',

			// One meta key holding most of a trip's settings. Only these paths
			// are references; everything else in there is content and numbers.
			'wp_travel_engine_setting.map.image_url'       => 'attachment',
			'wp_travel_engine_setting.trip_extra_services.*.id' => 'post',
			// A "default" service lists itself as its only option, by post id:
			// `ids => ['9769'], options => { 9769 => 'Insurance' }`. A custom
			// service uses 'opt_…' keys there, which the walker never touches.
			'wp_travel_engine_setting.trip_extra_services.*.ids.*' => 'post',
			'wp_travel_engine_setting.trip_extra_services.*.options.{}' => 'post',
			'wp_travel_engine_setting.trip_extra_services.*.descriptions.{}' => 'post',
			'wp_travel_engine_setting.trip_extra_services.*.prices.{}' => 'post',
			// The same service ids again, denormalised as "12,15,19".
			'wp_travel_engine_setting.wte_services_ids'    => 'post[]',

			// A package prices itself per pricing category, and the category is
			// a term. Every one of these maps is keyed by that term's id, so the
			// id to remap is the array key and the value beside it is money:
			// `prices => { 15 => 450 }`. `{}` names the keys (see Hint_Path).
			// Without these, an imported package keeps the source site's term
			// ids, which on the target belong to entirely different terms — the
			// price silently attaches to the wrong category, or to none.
			'package-categories.c_ids.{}'                  => 'term:trip-packages-categories',
			'package-categories.c_ids.*'                   => 'term:trip-packages-categories',
			'package-categories.labels.{}'                 => 'term:trip-packages-categories',
			'package-categories.prices.{}'                 => 'term:trip-packages-categories',
			'package-categories.pricing_types.{}'          => 'term:trip-packages-categories',
			'package-categories.enabled_sale.{}'           => 'term:trip-packages-categories',
			'package-categories.sale_prices.{}'            => 'term:trip-packages-categories',
			'package-categories.min_paxes.{}'              => 'term:trip-packages-categories',
			'package-categories.max_paxes.{}'              => 'term:trip-packages-categories',
			'package-categories.enabled_group_discount.{}' => 'term:trip-packages-categories',
			'package-categories.is_primary.{}'             => 'term:trip-packages-categories',
			'group-pricing.{}'                             => 'term:trip-packages-categories',
			'_primary_category_id'                         => 'term:trip-packages-categories',

			// Bookings. order_trips and cart_info.items describe what was
			// booked: the trip, and the package as price_key. The cart keys
			// they are indexed by embed the same two ids in a string, which no
			// hint can reach; WPTravelEngine_Module::import_payload() rewrites
			// those once the map is complete.
			'order_trips.*.ID'                             => 'post',
			'order_trips.*._cart_item_object.trip_id'      => 'post',
			'order_trips.*._cart_item_object.price_key'    => 'post',
			'cart_info.items.#.trip_id'                    => 'post',
			'cart_info.items.#.price_key'                  => 'post',
			'payments'                                     => 'post[]',
			'wp_travel_engine_booking_setting.place_order.tid' => 'post',
			'_migrated_to'                                 => 'post',
			'_migrated_from'                               => 'post',

			// Payments point back at their booking.
			'booking_id'                                   => 'post',

			// Customers list their bookings and booked trips.
			'wp_travel_engine_bookings'                    => 'post[]',
			'wp_travel_engine_booking_setting.0'           => 'post',
			'wp_travel_engine_booked_trip_setting.tid.#'   => 'post',

			// Enquiries name the trip twice.
			'wp_travel_engine_setting.enquiry.pname'       => 'post',
			'wp_travel_engine_enquiry_formdata.package_id' => 'post',
		);
	}
}
