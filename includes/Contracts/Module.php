<?php
/**
 * The Module contract every connector implements.
 *
 * @package Transtrix
 */

namespace Transtrix\Contracts;

use Transtrix\Import\Restore_Point;
use Transtrix\Reference\Id_Map;
use Transtrix\Result\Report;
use Transtrix\Runner\Job;

defined( 'ABSPATH' ) || exit;

/**
 * What a connector must provide.
 *
 * A connector is data, not code (invariant A1): it supplies the post types,
 * taxonomies and reference hints, and the generic engine does the work. The two
 * hook methods exist only because later connectors are known to need them; a
 * module that needs more than those means the engine is missing a capability.
 *
 * @since 0.1.0
 */
abstract class Module {

	/**
	 * Stable slug. Used as the manifest key and the module-card anchor.
	 *
	 * @since 0.1.0
	 *
	 * @return string
	 */
	abstract public function id(): string;

	/**
	 * Human-readable name, already translated by the implementer.
	 *
	 * @since 0.1.0
	 *
	 * @return string
	 */
	abstract public function label(): string;

	/**
	 * Whether the source plugin is active. Gates the card and the export.
	 *
	 * @since 0.1.0
	 *
	 * @return bool
	 */
	abstract public function is_available(): bool;

	/**
	 * Short line under the module name — usually the plugin and its version.
	 *
	 * Display only. Empty means the card simply omits the line.
	 *
	 * @since 0.1.0
	 *
	 * @return string
	 */
	public function source(): string {
		return '';
	}

	/**
	 * One sentence on what this module covers, for the module card.
	 *
	 * @since 0.1.0
	 *
	 * @return string
	 */
	public function description(): string {
		return '';
	}

	/**
	 * Post types this module owns.
	 *
	 * @since 0.1.0
	 *
	 * @return string[]
	 */
	abstract public function post_types(): array;

	/**
	 * Taxonomies this module owns, including runtime-registered ones.
	 *
	 * @since 0.1.0
	 *
	 * @return string[]
	 */
	abstract public function taxonomies(): array;

	/**
	 * Map of meta key => reference hint string ('post[]', 'attachment', ...).
	 *
	 * This is the map the generic reference walker consumes. It is the whole
	 * mechanism by which a connector stays configuration.
	 *
	 * @since 0.1.0
	 *
	 * @return array<string,string>
	 */
	abstract public function reference_hints(): array;

	/**
	 * Reference hints for meta this plugin writes onto other modules' posts.
	 *
	 * A field plugin stores its values on pages, products and trips alike, so
	 * its hints apply to every module's export while the plugin is active, and
	 * travel in the package so the importing site needs no copy of them.
	 *
	 * @since 0.4.0
	 *
	 * @return array<string,string>
	 */
	public function global_reference_hints(): array {
		return array();
	}

	/**
	 * Reference hints for term meta, keyed by the term meta key.
	 *
	 * Same notation as reference_hints(). A term image is an attachment id in
	 * term meta, which has to travel with the package and be remapped on import.
	 *
	 * @since 1.0.0
	 *
	 * @return array<string,string>
	 */
	public function term_reference_hints(): array {
		return array();
	}

	/**
	 * Post types whose slug does not say which record it is.
	 *
	 * An import recognises what is already there by its slug. A plugin that
	 * titles every booking "booking" makes that match any booking at all, so
	 * records of these types are recognised by where they came from instead.
	 *
	 * @since 1.0.0
	 *
	 * @return string[]
	 */
	public function generic_slug_types(): array {
		return array();
	}

	/**
	 * Post type or taxonomy slug => readable label, for when it is not registered.
	 *
	 * A type from an inactive plugin has no registered label, so the module card
	 * would show a raw slug. Registered labels override these.
	 *
	 * @since 1.0.0
	 *
	 * @return array<string,string>
	 */
	public function type_names(): array {
		return array();
	}

	/**
	 * Post type => count, for the module card.
	 *
	 * @since 0.1.0
	 *
	 * @return array<string,int>
	 */
	abstract public function counts(): array;

	/**
	 * Post types owned by this module that are never chosen directly.
	 *
	 * A dependent type is a child of another type in the same module (WP Travel
	 * Engine packages belong to a trip), so it is hidden from the selection list
	 * and travels with whatever references it. The exporter pulls them in
	 * through the module's own post reference hints.
	 *
	 * @since 0.1.0
	 *
	 * @return string[]
	 */
	public function dependent_post_types(): array {
		return array();
	}

	/**
	 * Post types the exporter pulls in when an exported post references them.
	 *
	 * Every dependent type, plus selectable types an object cannot work
	 * without — a trip's extra services are pickable on their own, but a trip
	 * imported without them books nothing.
	 *
	 * @since 0.1.0
	 *
	 * @return string[]
	 */
	public function followed_post_types(): array {
		return $this->dependent_post_types();
	}

	/**
	 * Option keys this module's posts are read against, carried with them.
	 *
	 * Option name => top-level keys inside that option's array. A plugin that
	 * stores per-post values keyed by ids defined in a global setting (WP
	 * Travel Engine's trip facts and tabs) renders nothing on a site that
	 * lacks those definitions. The importer adds what is missing and never
	 * overwrites a key the target site already has.
	 *
	 * @since 0.1.0
	 *
	 * @return array<string,string[]>
	 */
	public function shared_settings(): array {
		return array();
	}

	/**
	 * Post types a user may pick in the UI: everything but the dependents.
	 *
	 * @since 0.1.0
	 *
	 * @return string[]
	 */
	public function selectable_post_types(): array {
		return array_values( array_diff( $this->post_types(), $this->dependent_post_types() ) );
	}

	/**
	 * Post types that must never be exported.
	 *
	 * Invariant A6: transactional objects (orders, bookings, customers,
	 * payments, enquiries) are excluded, always.
	 *
	 * @since 0.1.0
	 *
	 * @return string[]
	 */
	public function excluded_post_types(): array {
		return array();
	}

	/**
	 * Meta keys that must never leave the site.
	 *
	 * Invariant A6 again, one level down. Excluding a transactional post type
	 * is not enough when the same data rides along on a content object's meta:
	 * a trip is exportable, but the waitlist of named people with their email
	 * addresses and access tokens stored against it is not, and neither are the
	 * booking ids, sold-seat counts and payment-gateway object ids that only
	 * mean anything on the site that produced them.
	 *
	 * Data, not code (A1): a connector names its keys and the engine strips
	 * them, so no module ever gets to decide what stripping means.
	 *
	 * @since 0.1.0
	 *
	 * @return string[]
	 */
	public function excluded_meta_keys(): array {
		return array();
	}

	/**
	 * Top-level upload directories whose files must keep their place.
	 *
	 * A store that sells files keeps them in a directory the web server will
	 * not serve (Easy Digital Downloads' `uploads/edd`). Imported into the
	 * usual dated directory, a paid file would get a public URL.
	 *
	 * @since 0.3.0
	 *
	 * @return string[]
	 */
	public function protected_upload_dirs(): array {
		return array();
	}

	/**
	 * Last chance to widen or narrow the job before the package is written.
	 *
	 * @since 0.1.0
	 *
	 * @param Job $job The export job.
	 * @return void
	 */
	public function before_export( Job $job ): void {
		unset( $job );
	}

	/**
	 * Definitions the module's content is read against that are not posts,
	 * terms or option slices — WooCommerce's global attributes, which live in a
	 * table of their own and must exist before a single pa_* term can.
	 *
	 * Written to the package as one JSON blob; the engine never looks inside.
	 *
	 * @since 0.1.0
	 *
	 * @param Job $job The export job.
	 * @return array<string,mixed>
	 */
	public function export_payload( Job $job ): array {
		unset( $job );
		return array();
	}

	/**
	 * Recreate what export_payload() carried, before the first term or post.
	 *
	 * Not called on a dry run: a dry run writes nothing.
	 *
	 * @since 0.1.0
	 *
	 * @param Job                 $job     The import job.
	 * @param array<string,mixed> $payload What export_payload() returned on the source site.
	 * @return void
	 */
	public function before_import( Job $job, array $payload ): void {
		unset( $job, $payload );
	}

	/**
	 * Content types the module moves itself, through its payload, rather than
	 * as posts. Slug => plural label.
	 *
	 * For data that is not in the posts table at all — WooCommerce orders under
	 * HPOS, WooCommerce customers (WordPress users). They are offered beside the
	 * post types and can be unticked like one; the job carries the chosen slugs
	 * in its 'payload_types' state for export_payload() to read.
	 *
	 * @since 0.1.0
	 *
	 * @return array<string,string>
	 */
	public function payload_types(): array {
		return array();
	}

	/**
	 * How many of each payload type exist here, for the module card.
	 *
	 * @since 0.1.0
	 *
	 * @return array<string,int>
	 */
	public function payload_counts(): array {
		return array();
	}

	/**
	 * How many objects importing this payload would create, for the dry run.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $payload The package payload.
	 * @return int
	 */
	public function payload_preview( array $payload ): int {
		unset( $payload );
		return 0;
	}

	/**
	 * Write the payload's own objects, after every post is created and linked.
	 *
	 * Runs after pass three, so the id map is complete: an order's line items
	 * can point at the products this same import just created. Every object
	 * written must be recorded on the restore point (invariant A3).
	 *
	 * @since 0.1.0
	 *
	 * @param Job                 $job     The import job.
	 * @param array<string,mixed> $payload The package payload.
	 * @param Id_Map              $map     Source id => new id, complete.
	 * @param Restore_Point       $restore Where created objects are recorded.
	 * @param Report              $report  Outcome report.
	 * @return void
	 */
	public function import_payload( Job $job, array $payload, Id_Map $map, Restore_Point $restore, Report $report ): void {
		unset( $job, $payload, $map, $restore, $report );
	}

	/**
	 * Payload lists import_payload() can take a few records at a time, in write order.
	 *
	 * An import runs in short steps, so a long list is handed over in slices:
	 * import_payload() gets the payload with every listed key emptied except
	 * one, which holds the next records. Keys not listed travel whole on every
	 * call. Empty means import_payload() runs once, with the whole payload.
	 *
	 * @since 0.2.0
	 *
	 * @return string[]
	 */
	public function payload_order(): array {
		return array();
	}

	/**
	 * Delete objects import_payload() created, for an undo.
	 *
	 * @since 0.1.0
	 *
	 * @param string $kind What Restore_Point::record_created_object() was told.
	 * @param int[]  $ids  Ids of that kind, newest first.
	 * @return int How many were deleted.
	 */
	public function rollback_objects( string $kind, array $ids ): int {
		unset( $kind, $ids );
		return 0;
	}

	/**
	 * Reasons this site cannot take the module's content yet, beyond the plugin
	 * being inactive — a missing table, a half-finished install. Each is a
	 * sentence a site owner can act on. Any one of them stops the import before
	 * anything is written.
	 *
	 * @since 0.1.0
	 *
	 * @return string[]
	 */
	public function import_blockers(): array {
		return array();
	}

	/**
	 * Post-import fixups the generic engine cannot know about.
	 *
	 * @since 0.1.0
	 *
	 * @param Job    $job    The import job.
	 * @param Report $report The report to annotate.
	 * @return void
	 */
	public function after_import( Job $job, Report $report ): void {
		unset( $job, $report );
	}
}
