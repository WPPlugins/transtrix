<?php
/**
 * Create, then remap, then link.
 *
 * @package Transtrix
 */

namespace Transtrix\Import;

use Transtrix\Contracts\Module;
use Transtrix\Media\Media_Importer;
use Transtrix\Package\Package_Reader;
use Transtrix\Reference\Block_Reference_Walker;
use Transtrix\Reference\Hint_Path;
use Transtrix\Reference\Id_Map;
use Transtrix\Reference\Reference_Hint;
use Transtrix\Reference\Reference_Walker;
use Transtrix\Result\Dry_Run_Result;
use Transtrix\Result\Report;
use Transtrix\Runner\Budget;
use Transtrix\Runner\Job;
use Transtrix\Runner\Job_Cancelled;
use Transtrix\Runner\Job_Store;

defined( 'ABSPATH' ) || exit;

/**
 * The import engine.
 *
 * Invariant A2: three passes, never fewer. Pass 1 creates every object so the
 * id map is complete; pass 2 rewrites references against that complete map;
 * pass 3 links structure. A single-pass import cannot avoid writing an id for
 * an object that does not exist yet, which is the bug this product exists to
 * fix. Collapsing these passes is a STOP condition, not an optimisation.
 *
 * Invariant A8: the passes run in steps. Each pass walks the package's records
 * by position, and the position, the id map and the report are a cursor a
 * later request picks up from, so no host's time limit decides how large an
 * import can be. A pass still finishes for every record before the next starts.
 *
 * @since 0.1.0
 * @since 0.2.0 Imports in resumable steps.
 */
class Three_Pass_Importer {

	/**
	 * Seconds between saves of the restore point inside one step.
	 */
	const SAVE_EVERY = 3;

	/**
	 * The validated package.
	 *
	 * @var Package_Reader
	 */
	private $package;

	/**
	 * The module whose reference hints apply.
	 *
	 * @var Module
	 */
	private $module;

	/**
	 * The conflict strategy.
	 *
	 * @var Conflict_Resolver
	 */
	private $resolver;

	/**
	 * The job being run.
	 *
	 * @var Job
	 */
	private $job;

	/**
	 * Old id => new id.
	 *
	 * @var Id_Map
	 */
	private $map;

	/**
	 * What this run changed, so it can be undone.
	 *
	 * @var Restore_Point
	 */
	private $restore;

	/**
	 * Posts written in pass 1, source id => new id. Passes 2 and 3 touch only these.
	 *
	 * @var array<int,int>
	 */
	private $imported = array();

	/**
	 * Terms this import created, source id => new id. Only these get term meta.
	 *
	 * @var array<int,int>
	 */
	private $created_terms = array();

	/**
	 * The package's posts, media and payload, read once per step.
	 *
	 * @var array<string,array<int|string,mixed>>|null
	 */
	private $lists = null;

	/**
	 * Source attachment URL => source attachment id, built once per step.
	 *
	 * @var array<string,int>|null
	 */
	private $media_urls = null;

	/**
	 * Hint rules by set (post or term), then by the meta key they start with, built once per step.
	 *
	 * @var array<string,array<string,array<int,array{segments:string[],hint:Reference_Hint}>>>
	 */
	private $rules = array();

	/**
	 * Taxonomies the package uses that this site does not register.
	 *
	 * @var array<string,bool>
	 */
	private $missing_taxonomies = array();

	/**
	 * Posts a step created and then died before it could say so, as a lookup.
	 *
	 * @var array<int,int>
	 */
	private $leftovers = array();

	/**
	 * Whether the package was made at this site's address.
	 *
	 * @var bool
	 */
	private $same_site;

	/**
	 * Who may write what: (array $postarr, int $existing_id) => bool.
	 * Null lets everything through, which is what an operator at the CLI gets.
	 *
	 * @var callable|null
	 */
	private $can_write;

	/**
	 * Whether records of a type this site does not register are left out
	 * instead of blocking the import.
	 *
	 * @var bool
	 */
	private $skip_missing;

	/**
	 * Constructor.
	 *
	 * @since 0.1.0
	 *
	 * @param Package_Reader    $package      A validated package.
	 * @param Module            $module       The module whose hints apply.
	 * @param Conflict_Resolver $resolver     Conflict strategy.
	 * @param Job               $job          The job being run.
	 * @param callable|null     $can_write    Per-object write check, or null to allow all.
	 * @param bool              $skip_missing Leave out types this site does not register.
	 */
	public function __construct( Package_Reader $package, Module $module, Conflict_Resolver $resolver, Job $job, ?callable $can_write = null, bool $skip_missing = false ) {
		$this->can_write    = $can_write;
		$this->skip_missing = $skip_missing;
		$this->package      = $package;
		$this->module       = $module;
		$this->resolver     = $resolver;
		$this->job          = $job;
		$this->map          = new Id_Map();
		$this->restore      = new Restore_Point( $job->id() );

		$manifest = $package->manifest();
		$source   = null === $manifest ? '' : (string) $manifest->get( 'source_url', '' );
		$resolver->match_by_source( $module->generic_slug_types(), $source );
		$this->same_site = home_url() === $source;
	}

	/**
	 * Report what the import would do, writing nothing.
	 *
	 * @since 0.1.0
	 * @since 1.0.0 Lists media files this site would refuse.
	 *
	 * @return Dry_Run_Result
	 */
	public function dry_run(): Dry_Run_Result {
		$result = new Dry_Run_Result();

		foreach ( $this->blockers() as $blocker ) {
			$result->add_blocker( $blocker );
		}

		// Offer to leave the missing types out only when that alone unblocks it.
		if ( ! $this->skip_missing && array() !== $result->blockers() && array() === $this->find_blockers( true ) ) {
			$result->set_skippable( $this->missing_types() );
		}

		$media    = $this->package->media();
		$posts    = $this->posts();
		$in_scope = $this->ids_in_package( $posts, $media );

		foreach ( $media as $record ) {
			$name = (string) ( $record['filename'] ?? '' );
			$name = '' === $name ? basename( (string) ( $record['file'] ?? '' ) ) : $name;

			if ( wp_check_filetype( $name )['ext'] ) {
				$result->add( 'media' );
			} else {
				$result->add_refused( $name );
			}
		}

		for ( $i = $this->module->payload_preview( $this->package->payload() ); $i > 0; $i-- ) {
			$result->add( 'create' );
		}

		foreach ( $posts as $record ) {
			$decision = $this->decide( $record );

			$this->resolver->take( $decision['existing_id'] );
			$result->add( 'update' === $decision['action'] ? 'update' : ( 'skip' === $decision['action'] ? 'skip' : 'create' ) );

			if ( 'skip' === $decision['action'] ) {
				continue;
			}

			$missing = $this->unresolvable_ids( $record, $in_scope );

			if ( $this->is_own_copy( $record, $decision['existing_id'] ) ) {
				$missing = array_values(
					array_filter(
						$missing,
						static function ( $id ) {
							return null === get_post( $id );
						}
					)
				);
			}

			$result->add_unresolved( $this->label( $record ), $missing );
		}

		return $result;
	}

	/**
	 * Run the whole import in this request: the CLI's way, and the tests'.
	 *
	 * @since 0.1.0
	 * @since 0.2.0 Runs through start() and step(), the same path the REST import takes.
	 *
	 * @return Report
	 * @throws Job_Cancelled When the job is cancelled mid-run; writes so far are rolled back.
	 */
	public function run(): Report {
		$cursor = $this->start();

		while ( 'done' !== $cursor['phase'] ) {
			$cursor = $this->step( $cursor, Budget::start() );
		}

		return Report::from_array( $cursor['report'] );
	}

	/**
	 * The cursor a fresh import starts from.
	 *
	 * @since 0.2.0
	 * @since 1.0.0 Carries the terms this import created.
	 *
	 * @return array<string,mixed>
	 */
	public function start(): array {
		return array(
			'phase'              => 'create',
			'at'                 => 0,
			'total'              => array_sum( array_column( $this->segments(), 2 ) ),
			'map'                => array(),
			'imported'           => array(),
			'created_terms'      => array(),
			'missing_taxonomies' => array(),
			'report'             => array(),
		);
	}

	/**
	 * Write records until the budget runs out, and say where to carry on.
	 *
	 * Always writes at least one record, so a budget spent before it starts
	 * still moves the import forward.
	 *
	 * @since 0.2.0
	 * @since 1.0.0 Runs the terms in their own create and remap runs.
	 *
	 * @param array<string,mixed> $cursor From start() or the previous step.
	 * @param Budget              $budget How long this step may run.
	 * @return array<string,mixed> The next cursor; phase 'done' once finished.
	 * @throws Job_Cancelled When the job is cancelled; everything written so far is rolled back.
	 * @throws \Throwable What a plugin threw; the restore point is saved first, so the import can be undone.
	 */
	public function step( array $cursor, Budget $budget ): array {
		$this->map                = Id_Map::from_array( (array) $cursor['map'] );
		$this->imported           = array_map( 'intval', (array) $cursor['imported'] );
		$this->created_terms      = array_map( 'intval', (array) ( $cursor['created_terms'] ?? array() ) );
		$this->missing_taxonomies = (array) $cursor['missing_taxonomies'];
		$this->restore            = Restore_Point::load( $this->job->id() ) ?? new Restore_Point( $this->job->id() );
		$this->lists              = null;
		$report                   = Report::from_array( (array) $cursor['report'] );
		$mapped                   = $this->map->to_array()[ Reference_Hint::TYPE_POST ] ?? array();
		$this->leftovers          = array_flip( array_diff( $this->restore->created_posts(), $mapped ) );

		array_map( array( $this->resolver, 'take' ), $mapped );

		$this->job->set_state( 'imported_ids', array_values( $this->imported ) );

		// An import never emails anyone. Creating a booking or an order fires
		// the same hooks a real checkout does, and a customer must not get a
		// receipt for a purchase they made years ago on another site.
		add_filter( 'pre_wp_mail', '__return_false', PHP_INT_MAX );
		// Nor does it tell anyone else: WooCommerce webhooks carry the whole
		// order, and deferred emails would go out after the filter above is gone.
		add_filter( 'woocommerce_webhook_should_deliver', '__return_false', PHP_INT_MAX );
		add_filter( 'woocommerce_defer_transactional_emails', '__return_false', PHP_INT_MAX );

		// Term counts once per step, not after every post: each recount is a
		// query per term, and an import assigns thousands of terms.
		wp_defer_term_counting( true );

		$segments = $this->segments();
		$at       = (int) $cursor['at'];
		$phase    = '';
		$saved    = time();

		try {
			do {
				$unit = self::locate( $segments, $at );

				if ( null === $unit ) {
					break;
				}

				if ( $unit[0] !== $phase ) {
					$phase = $unit[0];
					$this->phase( $phase );
				} else {
					Job_Cancelled::check( $this->job->id() );
				}

				$this->write( $unit[0], $unit[1], $unit[2], $report );
				++$at;

				// A step the server kills says nothing on its way out: what it wrote must be on record by then.
				if ( time() - $saved >= self::SAVE_EVERY ) {
					$this->restore->save();
					$saved = time();
				}
			} while ( ! $budget->spent() );

			$this->restore->save();
		} catch ( Job_Cancelled $cancelled ) {
			// The page closed mid-import: undo what was written so far.
			$this->restore->rollback( $this->module );

			throw $cancelled;
		} catch ( \Throwable $error ) {
			// Another plugin's hook threw: keep what is needed to undo the import.
			$this->restore->save();

			throw $error;
		} finally {
			wp_defer_term_counting( false );
			remove_filter( 'pre_wp_mail', '__return_false', PHP_INT_MAX );
			remove_filter( 'woocommerce_webhook_should_deliver', '__return_false', PHP_INT_MAX );
			remove_filter( 'woocommerce_defer_transactional_emails', '__return_false', PHP_INT_MAX );
		}

		$next = self::locate( $segments, $at );

		return array(
			'phase'              => null === $next ? 'done' : $next[0],
			'at'                 => $at,
			'total'              => (int) $cursor['total'],
			'map'                => $this->map->to_array(),
			'imported'           => $this->imported,
			'created_terms'      => $this->created_terms,
			'missing_taxonomies' => $this->missing_taxonomies,
			'report'             => $report->to_array(),
		);
	}

	/**
	 * The import as an ordered list of runs: phase, what it walks, how many.
	 *
	 * Counts come from the package and this site's registered types, so every
	 * step of one import sees the same list and a position means the same record.
	 *
	 * @since 0.2.0
	 * @since 1.0.0 Adds the terms runs after setup and before the posts remap.
	 *
	 * @return array<int,array{0:string,1:string,2:int}>
	 */
	private function segments(): array {
		$posts    = count( $this->lists()['posts'] );
		$terms    = count( $this->lists()['terms'] );
		$payload  = $this->lists()['payload'];
		$segments = array(
			array( 'create', 'setup', 1 ),
			array( 'create', 'terms', $terms ),
			array( 'create', 'media', count( $this->lists()['media'] ) ),
			array( 'create', 'posts', $posts ),
			array( 'remap', 'terms', $terms ),
			array( 'remap', 'posts', $posts ),
			array( 'link', 'posts', $posts ),
		);

		$order = $this->module->payload_order();

		if ( array() === $order ) {
			$segments[] = array( 'payload', '', 1 );
		}

		foreach ( $order as $key ) {
			$segments[] = array( 'payload', (string) $key, count( (array) ( $payload[ $key ] ?? array() ) ) );
		}

		$segments[] = array( 'restore-point', 'finish', 1 );

		return $segments;
	}

	/**
	 * Which run and record a position falls on.
	 *
	 * @since 0.2.0
	 *
	 * @param array<int,array{0:string,1:string,2:int}> $segments From segments().
	 * @param int                                       $at       Position.
	 * @return array{0:string,1:string,2:int}|null Phase, run, index; null past the end.
	 */
	private static function locate( array $segments, int $at ): ?array {
		foreach ( $segments as $segment ) {
			if ( $at < $segment[2] ) {
				return array( $segment[0], $segment[1], $at );
			}

			$at -= $segment[2];
		}

		return null;
	}

	/**
	 * The package's lists, read once per step rather than once per record.
	 *
	 * @since 0.2.0
	 * @since 1.0.0 Adds the merged, parents-first term list.
	 *
	 * @return array<string,array<int|string,mixed>>
	 */
	private function lists(): array {
		if ( null === $this->lists ) {
			$this->lists = array(
				'terms'    => Term_List::build( $this->package->terms(), $this->posts() ),
				'posts'    => $this->posts(),
				'media'    => $this->package->media(),
				'post_ids' => array_flip( array_map( 'intval', array_column( $this->posts(), 'id' ) ) ),
				'payload'  => $this->may_write_site() ? $this->package->payload() : array(),
			);
		}

		return $this->lists;
	}

	/**
	 * Write one record of one run.
	 *
	 * @since 0.2.0
	 * @since 1.0.0 Handles the terms runs.
	 *
	 * @param string $phase  Phase slug.
	 * @param string $run    What the phase walks: setup, terms, media, posts, a payload key, finish.
	 * @param int    $index  Position inside that run.
	 * @param Report $report Outcome report.
	 * @return void
	 */
	private function write( string $phase, string $run, int $index, Report $report ): void {
		$posts = $this->lists()['posts'];

		if ( 'setup' === $run ) {
			$this->setup( $report );
		} elseif ( 'terms' === $run ) {
			$term = (array) $this->lists()['terms'][ $index ];

			if ( 'create' === $phase ) {
				$this->create_term( (string) $term['taxonomy'], $term );
			} else {
				$this->remap_term( $term, $report );
			}
		} elseif ( 'media' === $run ) {
			$this->create_media( (array) $this->lists()['media'][ $index ], $report );
		} elseif ( 'create' === $phase ) {
			$this->create_post( (array) $posts[ $index ], $report );
		} elseif ( 'remap' === $phase ) {
			$this->remap_post( (array) $posts[ $index ], $report );
		} elseif ( 'link' === $phase ) {
			$this->link_post( (array) $posts[ $index ] );
		} elseif ( 'payload' === $phase ) {
			$this->import_payload( $run, $index, $report );
		} else {
			$this->finish( $report );
		}
	}

	/**
	 * Source attachment URL => source attachment id, for attachment URL hints.
	 *
	 * @since 0.3.0
	 *
	 * @return array<string,int>
	 */
	private function media_urls(): array {
		if ( null === $this->media_urls ) {
			$this->media_urls = array();

			foreach ( $this->lists()['media'] as $record ) {
				if ( ! empty( $record['url'] ) && ! empty( $record['id'] ) ) {
					$this->media_urls[ (string) $record['url'] ] = (int) $record['id'];
				}
			}
		}

		return $this->media_urls;
	}

	/**
	 * Before the first record: what every later record is keyed by.
	 *
	 * @since 0.2.0
	 * @since 1.0.0 Terms are created in their own run.
	 *
	 * @param Report $report Outcome report.
	 * @return void
	 */
	private function setup( Report $report ): void {
		if ( $this->skip_missing && array() !== $this->missing_types() ) {
			$report->add_warning(
				$this->module->label(),
				sprintf(
					/* translators: %s: comma-separated content type names. */
					__( 'Not imported, because this site has no place to store them: %s.', 'transtrix' ),
					implode( ', ', $this->missing_types() )
				)
			);
		}

		if ( ! $this->may_write_site() && array() !== array_filter( $this->package->payload() ) ) {
			$report->add_warning(
				$this->module->label(),
				__( 'Orders, customers and store settings in this package were not imported. Only an administrator can import them.', 'transtrix' )
			);
		}

		if ( ! $this->may_upload() && array() !== $this->lists()['media'] ) {
			$report->add_warning( __( 'Media', 'transtrix' ), __( 'Images and files were left out: your account cannot upload files.', 'transtrix' ) );
		}

		$this->module->before_import( $this->job, $this->lists()['payload'] );
		$this->merge_shared_settings();
	}

	/**
	 * Whether this run may add media.
	 *
	 * Held to the importing user's caps: no media for an account that cannot upload files.
	 *
	 * @since 0.2.0
	 *
	 * @return bool
	 */
	private function may_upload(): bool {
		return null === $this->can_write || current_user_can( 'upload_files' );
	}

	/**
	 * Hand the module the next slice of its payload.
	 *
	 * @since 0.2.0
	 *
	 * @param string $key    Payload key being walked, '' for the whole payload at once.
	 * @param int    $index  Position in that list.
	 * @param Report $report Outcome report.
	 * @return void
	 */
	private function import_payload( string $key, int $index, Report $report ): void {
		$payload = $this->lists()['payload'];
		$slice   = $payload;

		if ( '' !== $key ) {
			foreach ( $this->module->payload_order() as $listed ) {
				$slice[ $listed ] = array();
			}

			$slice[ $key ] = array_slice( array_values( (array) ( $payload[ $key ] ?? array() ) ), $index, 1 );
		}

		$this->module->import_payload( $this->job, $slice, $this->map, $this->restore, $report );
	}

	/**
	 * After the last record: what the module rebuilds from everything written.
	 *
	 * @since 0.2.0
	 * @since 0.3.0 Also hands over the objects import_payload() created.
	 *
	 * @param Report $report Outcome report.
	 * @return void
	 */
	private function finish( Report $report ): void {
		$this->report_missing_taxonomies( $report );

		$this->job->set_state( 'restore_point', $this->job->id() );
		// after_import() needs to know what was written: a plugin that caches
		// per object (WooCommerce caches a product's type) cached it in pass
		// one, before the terms that decide it were linked in pass three.
		$this->job->set_state( 'imported_ids', array_values( $this->imported ) );
		// And what import_payload() created, kind => ids: an order's stats are
		// rebuilt once, here, not per order.
		$this->job->set_state( 'created_objects', $this->restore->created_objects() );
		$this->module->after_import( $this->job, $report );
	}

	/**
	 * Why this site cannot take the package, before anything is written.
	 *
	 * A post of an unregistered type still inserts — WordPress does not check —
	 * and leaves rows nothing on the site can show, edit or delete. So a
	 * missing plugin is a stop, not a warning.
	 *
	 * @since 0.1.0
	 *
	 * @return string[] Sentences a site owner can act on. Empty when the import may run.
	 */
	public function blockers(): array {
		return $this->find_blockers( $this->skip_missing );
	}

	/**
	 * Package types this site does not register.
	 *
	 * @since 0.1.0
	 *
	 * @return string[]
	 */
	public function missing_types(): array {
		$missing = array();

		foreach ( $this->package->posts() as $record ) {
			$type = isset( $record['post_type'] ) ? (string) $record['post_type'] : '';

			if ( '' !== $type && ! post_type_exists( $type ) ) {
				$missing[ $type ] = true;
			}
		}

		return array_keys( $missing );
	}

	/**
	 * The package's records this run will import.
	 *
	 * @since 0.1.0
	 *
	 * @return array<int,array<string,mixed>>
	 */
	private function posts(): array {
		if ( ! $this->skip_missing ) {
			return $this->package->posts();
		}

		$missing = $this->missing_types();

		return array_values(
			array_filter(
				$this->package->posts(),
				static function ( $record ) use ( $missing ) {
					return ! in_array( (string) ( $record['post_type'] ?? '' ), $missing, true );
				}
			)
		);
	}

	/**
	 * Blockers, with or without the types this site does not register.
	 *
	 * @since 0.1.0
	 *
	 * @param bool $skip_missing Whether records of a missing type are left out.
	 * @return string[]
	 */
	private function find_blockers( bool $skip_missing ): array {
		$blockers = array();

		if ( ! $this->module->is_available() ) {
			$blockers[] = sprintf(
				/* translators: %s: plugin or module name, e.g. WooCommerce. */
				__( 'This package needs %s, which is not active on this site. Install and activate it, then import again. Nothing has been changed.', 'transtrix' ),
				$this->module->label()
			);

			// The rest would only restate the same cause type by type.
			return $blockers;
		}

		$missing = array();
		$foreign = array();
		$allowed = array_diff(
			array_merge( $this->module->post_types(), $this->module->dependent_post_types() ),
			$this->module->excluded_post_types()
		);

		foreach ( $this->package->posts() as $record ) {
			$type = isset( $record['post_type'] ) ? (string) $record['post_type'] : '';

			// Left out records are never written, so they cannot block.
			if ( $skip_missing && '' !== $type && ! post_type_exists( $type ) ) {
				continue;
			}

			if ( '' !== $type && ! post_type_exists( $type ) ) {
				$missing[ $type ] = true;
			}

			if ( ! in_array( $type, $allowed, true ) ) {
				$foreign[ '' === $type ? 'post' : $type ] = true;
			}
		}

		// A package is only trusted to write the types its module owns. Anything
		// else — templates, global styles, orders — came from a crafted file.
		if ( array() !== $foreign ) {
			$blockers[] = sprintf(
				/* translators: %s: comma-separated content type names. */
				__( 'This package contains content types it is not allowed to import: %s. Nothing has been changed.', 'transtrix' ),
				implode( ', ', array_keys( $foreign ) )
			);
		}

		if ( array() !== $missing ) {
			$blockers[] = sprintf(
				/* translators: %s: comma-separated content type names. */
				__( 'This site has no place to store these content types: %s. Activate the plugin that adds them, then import again. Nothing has been changed.', 'transtrix' ),
				implode( ', ', array_keys( $missing ) )
			);
		}

		return array_merge( $blockers, $this->module->import_blockers() );
	}

	/**
	 * Record which pass is running, so a client polling the job can show it.
	 *
	 * @since 0.1.0
	 *
	 * @param string $phase Phase slug.
	 * @return void
	 */
	private function phase( string $phase ): void {
		Job_Cancelled::check( $this->job->id() );

		Job_Store::update( $this->job->id(), array( 'phase' => $phase ) );
	}

	/**
	 * The restore point for this run.
	 *
	 * @since 0.1.0
	 *
	 * @return Restore_Point
	 */
	public function restore_point(): Restore_Point {
		return $this->restore;
	}

	/**
	 * The id map this run built.
	 *
	 * @since 0.1.0
	 *
	 * @return Id_Map
	 */
	public function id_map(): Id_Map {
		return $this->map;
	}

	/**
	 * Pass 1, media — one file, matched by checksum before it is sideloaded.
	 *
	 * @since 0.2.0
	 * @since 0.3.0 Keeps the module's protected upload directories.
	 *
	 * @param array<string,mixed> $record One media record.
	 * @param Report              $report Outcome report.
	 * @return void
	 */
	private function create_media( array $record, Report $report ): void {
		if ( $this->may_upload() ) {
			( new Media_Importer( $this->package->work_dir(), $this->module->protected_upload_dirs() ) )->import( array( $record ), $this->map, $report, $this->restore );
		}
	}

	/**
	 * What the resolver makes of a record: one path for the preview and the import.
	 *
	 * @since 1.0.0
	 *
	 * @param array<string,mixed> $record One post record. Gains `parent_missing` when its parent did not travel.
	 * @return array{action:string,existing_id:int}
	 */
	private function decide( array &$record ): array {
		$parent = (int) ( $record['post_parent'] ?? 0 );

		$record['parent_missing'] = $parent > 0 && ! isset( $this->lists()['post_ids'][ $parent ] );

		return $this->resolver->resolve( $record );
	}

	/**
	 * Pass 1 — create one post and its terms. No references are written yet.
	 *
	 * @since 0.2.0
	 * @since 1.0.0 Terms are created in their own run.
	 *
	 * @param array<string,mixed> $record One post record.
	 * @param Report              $report Outcome report.
	 * @return void
	 */
	private function create_post( array $record, Report $report ): void {
		$decision = $this->decide( $record );
		$old_id   = isset( $record['id'] ) ? (int) $record['id'] : 0;
		$leftover = isset( $this->leftovers[ $decision['existing_id'] ] );

		$this->resolver->take( $decision['existing_id'] );

		// Ours already, from a step that died: finish it rather than call it the site's own.
		if ( $leftover ) {
			$decision['action'] = 'update';
		}

		if ( 'skip' === $decision['action'] ) {
			$this->map->add( Reference_Hint::TYPE_POST, $old_id, (int) $decision['existing_id'] );
			$report->add_skipped();
			return;
		}

		$postarr = array(
			'post_type'     => (string) ( $record['post_type'] ?? 'post' ),
			'post_title'    => (string) ( $record['post_title'] ?? '' ),
			'post_name'     => (string) ( $record['post_name'] ?? '' ),
			'post_status'   => (string) ( $record['post_status'] ?? 'draft' ),
			'post_content'  => (string) ( $record['post_content'] ?? '' ),
			'post_excerpt'  => (string) ( $record['post_excerpt'] ?? '' ),
			'post_password' => (string) ( $record['post_password'] ?? '' ),
			'post_date_gmt' => (string) ( $record['post_date_gmt'] ?? '' ),
			// Parent, menu order and terms are pass 3. Meta is pass 2.
			'post_parent'   => 0,
		);

		$existing_id = 'update' === $decision['action'] ? (int) $decision['existing_id'] : 0;

		if ( null !== $this->can_write && ! call_user_func( $this->can_write, $postarr, $existing_id ) ) {
			$report->add_failure( $this->label( $record ), __( 'You are not allowed to create or change this item.', 'transtrix' ) );
			return;
		}

		if ( 'update' === $decision['action'] ) {
			if ( ! $leftover ) {
				$this->restore->record_updated_post( (int) $decision['existing_id'] );
			}

			$postarr['ID'] = (int) $decision['existing_id'];
			// It stays under its parent until pass 3: moved to the top, its slug could clash there.
			unset( $postarr['post_parent'] );

			if ( ! isset( $record['post_password'] ) ) {
				// A package from before passwords travelled says nothing about this one.
				unset( $postarr['post_password'] );
			}

			$new_id = wp_update_post( wp_slash( $postarr ), true );
		} else {
			// The source slug travels, so a second import of the same package
			// recognises what it already created — the resolver matches on slug.
			// create-new is the one strategy that wants a fresh one, since a
			// deliberate duplicate must not collide with its original.
			$unfinished = false;

			if ( Conflict_Resolver::CREATE_NEW === $this->resolver->strategy() ) {
				unset( $postarr['post_name'] );
			} elseif ( '' !== $postarr['post_name'] && ! empty( $record['post_parent'] ) && empty( $record['parent_missing'] ) && Conflict_Resolver::is_pathed( $postarr['post_type'] ) ) {
				// Its slug may be another page's at the top level; pass 3 gives it the real one, under its parent.
				$postarr['post_name'] .= '-' . $old_id;
				$unfinished            = true;
			}

			$new_id = wp_insert_post( wp_slash( $postarr ), true );

			if ( $unfinished && ! is_wp_error( $new_id ) ) {
				// Until pass 3 its slug does not say what it is, and an import that stops first must find it.
				update_post_meta( $new_id, Conflict_Resolver::SOURCE_META, wp_slash( $this->resolver->origin( $record ) ) );
			}
		}

		if ( is_wp_error( $new_id ) ) {
			$report->add_failure( $this->label( $record ), $new_id->get_error_message() );
			return;
		}

		$new_id = (int) $new_id;

		if ( 'update' === $decision['action'] && ! $leftover ) {
			$report->add_updated();
		} else {
			$report->add_created();
		}

		if ( 'update' !== $decision['action'] ) {
			$this->restore->record_created_post( $new_id );
		}

		$marker = $this->resolver->marker( $record );

		if ( '' !== $marker && ( $leftover || 'update' !== $decision['action'] ) ) {
			update_post_meta( $new_id, Conflict_Resolver::SOURCE_META, wp_slash( $marker ) );
		}

		$this->resolver->take( $new_id );

		$this->map->add( Reference_Hint::TYPE_POST, $old_id, $new_id );
		$this->imported[ $old_id ] = $new_id;
	}

	/**
	 * Pass 2 — rewrite one post's references against the now-complete map.
	 *
	 * @since 0.2.0
	 * @since 0.3.0 Rewrites attachment URLs too.
	 * @since 0.4.0 Applies the package's hints and `#` hint keys.
	 *
	 * @param array<string,mixed> $record One post record.
	 * @param Report              $report Outcome report.
	 * @return void
	 */
	private function remap_post( array $record, Report $report ): void {
		$old_id = isset( $record['id'] ) ? (int) $record['id'] : 0;

		if ( ! isset( $this->imported[ $old_id ] ) ) {
			return;
		}

		$new_id = $this->imported[ $old_id ];
		$meta   = isset( $record['meta'] ) && is_array( $record['meta'] ) ? $record['meta'] : array();
		$walker = new Reference_Walker( $this->media_urls(), $this->is_own_copy( $record, $new_id ) );

		foreach ( $meta as $key => $values ) {
			if ( self::is_protected_meta( (string) $key ) ) {
				continue;
			}

			// Hidden (_-prefixed) meta skips the content filters. A user who may
			// not post unfiltered HTML (an editor on multisite) only writes it
			// where WordPress itself would let them.
			if ( null !== $this->can_write && ! current_user_can( 'unfiltered_html' ) && '_thumbnail_id' !== $key
				&& \is_protected_meta( (string) $key, 'post' ) && ! current_user_can( 'edit_post_meta', $new_id, (string) $key ) ) {
				$report->add_warning(
					$this->label( $record ) . ' › ' . $key,
					__( 'This hidden field was left out: only an administrator can import it.', 'transtrix' )
				);
				continue;
			}

			$rules = $this->rules_for( (string) $key );

			delete_post_meta( $new_id, (string) $key );

			foreach ( (array) $values as $value ) {
				$unresolved = array();
				$value      = $this->rewrite_value( $value, $rules, $walker, $unresolved );

				if ( array() !== $unresolved ) {
					// A warning, not a failure: the object is written and
					// stands. Only the link to something the package does
					// not contain could not be followed.
					$report->add_warning( $this->label( $record ) . ' › ' . $key, self::unresolved_message( $unresolved ) );
				}

				add_post_meta( $new_id, (string) $key, wp_slash( $value ) );
			}
		}

		$content = (string) ( $record['post_content'] ?? '' );

		if ( '' === $content ) {
			return;
		}

		$rewritten = ( new Block_Reference_Walker() )->rewrite( $content, $this->map );

		if ( $rewritten['value'] !== $content ) {
			wp_update_post(
				array(
					'ID'           => $new_id,
					'post_content' => wp_slash( $rewritten['value'] ),
				)
			);
		}
	}

	/**
	 * Pass 2 for a term — write its meta with ids rewritten, on terms this import created.
	 *
	 * A term that already existed here keeps its own meta: an import never
	 * rewrites this site's own data.
	 *
	 * @since 1.0.0
	 *
	 * @param array<string,mixed> $term   One term entry.
	 * @param Report              $report Outcome report.
	 * @return void
	 */
	private function remap_term( array $term, Report $report ): void {
		$old_id = isset( $term['id'] ) ? (int) $term['id'] : 0;

		if ( ! isset( $this->created_terms[ $old_id ] ) ) {
			return;
		}

		$new_id = $this->created_terms[ $old_id ];
		$meta   = isset( $term['meta'] ) && is_array( $term['meta'] ) ? $term['meta'] : array();
		$walker = new Reference_Walker( $this->media_urls() );
		$label  = isset( $term['name'] ) ? (string) $term['name'] : (string) ( $term['slug'] ?? '' );

		foreach ( $meta as $key => $values ) {
			if ( self::is_protected_meta( (string) $key ) ) {
				continue;
			}

			if ( null !== $this->can_write && ! current_user_can( 'unfiltered_html' )
				&& \is_protected_meta( (string) $key, 'term' ) && ! current_user_can( 'edit_term_meta', $new_id, (string) $key ) ) {
				$report->add_warning(
					$label . ' › ' . $key,
					__( 'This hidden field was left out: only an administrator can import it.', 'transtrix' )
				);
				continue;
			}

			$rules = $this->rules_for( (string) $key, 'term' );

			delete_term_meta( $new_id, (string) $key );

			foreach ( (array) $values as $value ) {
				$unresolved = array();
				$value      = $this->rewrite_value( $value, $rules, $walker, $unresolved );

				if ( array() !== $unresolved ) {
					$report->add_warning( $label . ' › ' . $key, self::unresolved_message( $unresolved ) );
				}

				add_term_meta( $new_id, (string) $key, wp_slash( $value ) );
			}
		}
	}

	/**
	 * One meta value with every hinted reference rewritten through the id map.
	 *
	 * @since 1.0.0
	 *
	 * @param mixed                                                   $value      The carried value.
	 * @param array<int,array{segments:string[],hint:Reference_Hint}> $rules      Rules for its key.
	 * @param Reference_Walker                                        $walker     The walker.
	 * @param array<int,int|string>                                   $unresolved Collects ids that had no match.
	 * @return mixed
	 */
	private function rewrite_value( $value, array $rules, Reference_Walker $walker, array &$unresolved ) {
		$map = $this->map;

		// More than one rule can apply to one meta key, so they are collected
		// into a single failure rather than one per rule.
		foreach ( $rules as $rule ) {
			$value = Hint_Path::rewrite_at(
				$value,
				$rule['segments'],
				static function ( $leaf ) use ( $walker, $rule, $map, &$unresolved ) {
					$rewritten = $walker->rewrite( $leaf, $rule['hint'], $map );

					if ( $rule['hint']->reports_unresolved() ) {
						$unresolved = array_merge( $unresolved, $rewritten['unresolved'] );
					}

					return $rewritten['value'];
				}
			);
		}

		return $value;
	}

	/**
	 * The warning text for references that could not be followed.
	 *
	 * @since 1.0.0
	 *
	 * @param array<int,int|string> $unresolved Source ids.
	 * @return string
	 */
	private static function unresolved_message( array $unresolved ): string {
		return sprintf(
			/* translators: %s: comma-separated list of ids. */
			__( 'These linked items could not be found: %s', 'transtrix' ),
			implode( ', ', array_unique( $unresolved ) )
		);
	}

	/**
	 * Whether a record is an earlier state of this very post.
	 *
	 * Same address and same id: the ids it names are this site's own, whether or
	 * not what they name is in the package.
	 *
	 * @since 1.0.0
	 *
	 * @param array<string,mixed> $record  One post record.
	 * @param int                 $post_id The local post it goes into.
	 * @return bool
	 */
	private function is_own_copy( array $record, int $post_id ): bool {
		return $this->same_site && $post_id > 0 && (int) ( $record['id'] ?? 0 ) === $post_id;
	}

	/**
	 * Pass 3 — one post's parent, menu order and taxonomy assignment.
	 *
	 * @since 0.2.0
	 *
	 * @param array<string,mixed> $record One post record.
	 * @return void
	 */
	private function link_post( array $record ): void {
		$old_id = isset( $record['id'] ) ? (int) $record['id'] : 0;

		if ( ! isset( $this->imported[ $old_id ] ) ) {
			return;
		}

		$new_id     = $this->imported[ $old_id ];
		$old_parent = isset( $record['post_parent'] ) ? (int) $record['post_parent'] : 0;
		$new_parent = $old_parent > 0 ? $this->map->get( Reference_Hint::TYPE_POST, $old_parent ) : null;

		$postarr = array(
			'ID'          => $new_id,
			'post_parent' => null === $new_parent ? 0 : $new_parent,
			'menu_order'  => isset( $record['menu_order'] ) ? (int) $record['menu_order'] : 0,
		);

		if ( ! empty( $record['post_name'] ) && Conflict_Resolver::CREATE_NEW !== $this->resolver->strategy() && Conflict_Resolver::is_pathed( (string) $record['post_type'] ) ) {
			$postarr['post_name'] = (string) $record['post_name'];
		}

		wp_update_post( $postarr );

		if ( isset( $postarr['post_name'] ) && '' === $this->resolver->marker( $record ) ) {
			delete_post_meta( $new_id, Conflict_Resolver::SOURCE_META );
		}

		foreach ( isset( $record['terms'] ) && is_array( $record['terms'] ) ? $record['terms'] : array() as $taxonomy => $terms ) {
			$taxonomy = (string) $taxonomy;

			if ( ! taxonomy_exists( $taxonomy ) || ! $this->may_use_taxonomy( $taxonomy, 'assign_terms' ) ) {
				continue;
			}

			// By id, and only terms pass 1 created or found: a slug would let
			// wp_set_object_terms() create terms no restore point records.
			$term_ids = array();

			foreach ( (array) $terms as $term ) {
				$found = isset( $term['slug'] ) && '' !== $term['slug'] ? get_term_by( 'slug', (string) $term['slug'], $taxonomy ) : false;

				if ( $found instanceof \WP_Term ) {
					$term_ids[] = (int) $found->term_id;
				}
			}

			if ( array() !== $term_ids ) {
				wp_set_object_terms( $new_id, $term_ids, $taxonomy, false );
			}
		}
	}

	/**
	 * Add the global definitions the package's posts are keyed by.
	 *
	 * Only what the target lacks: a key it already has keeps its value, so an
	 * import never rewrites this site's own settings.
	 *
	 * @since 0.1.0
	 *
	 * @return void
	 */
	private function merge_shared_settings(): void {
		if ( ! $this->may_write_site() ) {
			return;
		}

		$allowed = $this->module->shared_settings();

		foreach ( $this->package->settings() as $option => $carried ) {
			// The package names options; only the ones this module declares
			// are ever written.
			if ( ! isset( $allowed[ $option ] ) || ! is_array( $carried ) ) {
				continue;
			}

			$current  = get_option( (string) $option );
			$existed  = false !== $current;
			$autoload = $existed ? null : false;
			$current  = is_array( $current ) ? $current : array();
			$merged   = $current;

			foreach ( (array) $allowed[ $option ] as $key ) {
				if ( isset( $carried[ $key ] ) ) {
					$merged[ $key ] = self::fill_missing( $current[ $key ] ?? null, $carried[ $key ] );
				}
			}

			if ( $merged !== $current ) {
				$this->restore->record_option_change( (string) $option, $current, $merged, $existed );
				update_option( (string) $option, $merged, $autoload );
			}
		}
	}

	/**
	 * Fill what $target lacks from $source, recursively. $target always wins.
	 *
	 * Lists are unioned by value rather than by index, so two sites' lists
	 * of sleep modes combine instead of one overwriting the other's slots.
	 *
	 * @since 0.1.0
	 *
	 * @param mixed $target The local value.
	 * @param mixed $source The carried value.
	 * @return mixed
	 */
	private static function fill_missing( $target, $source ) {
		if ( null === $target ) {
			return $source;
		}

		if ( ! is_array( $target ) || ! is_array( $source ) ) {
			return $target;
		}

		if ( wp_is_numeric_array( $target ) && wp_is_numeric_array( $source ) && array_keys( $source ) === range( 0, count( $source ) - 1 ) ) {
			foreach ( $source as $item ) {
				if ( ! in_array( $item, $target, false ) ) { // phpcs:ignore WordPress.PHP.StrictInArray.FoundNonStrictFalse -- loose on purpose: '1' and 1 are the same entry.
					$target[] = $item;
				}
			}

			return $target;
		}

		foreach ( $source as $key => $item ) {
			$target[ $key ] = self::fill_missing( $target[ $key ] ?? null, $item );
		}

		return $target;
	}

	/**
	 * Report every taxonomy the package needed that this site does not have.
	 *
	 * @since 0.1.0
	 *
	 * @param Report $report Outcome report.
	 * @return void
	 */
	private function report_missing_taxonomies( Report $report ): void {
		foreach ( array_keys( $this->missing_taxonomies ) as $taxonomy ) {
			$report->add_warning(
				(string) $taxonomy,
				__( 'This site has no place for these categories, so they were not added. Activate the plugin that adds them, then import again.', 'transtrix' )
			);
		}
	}

	/**
	 * Create one term, or map an existing one, recording old id => new id.
	 *
	 * @since 0.1.0
	 * @since 1.0.0 Remembers the terms it creates, so only those get meta.
	 *
	 * @param string              $taxonomy Taxonomy name.
	 * @param array<string,mixed> $term     One term entry.
	 * @return void
	 */
	private function create_term( string $taxonomy, array $term ): void {
		if ( ! taxonomy_exists( $taxonomy ) ) {
			// Silence here is how a plugin's runtime taxonomy disappears on
			// the target site. Say so instead.
			$this->missing_taxonomies[ $taxonomy ] = true;
			return;
		}

		if ( ! $this->may_use_taxonomy( $taxonomy, 'edit_terms' ) ) {
			return;
		}

		$slug   = isset( $term['slug'] ) ? (string) $term['slug'] : '';
		$old_id = isset( $term['id'] ) ? (int) $term['id'] : 0;

		if ( '' === $slug ) {
			return;
		}

		$existing = get_term_by( 'slug', $slug, $taxonomy );

		if ( $existing instanceof \WP_Term ) {
			// Already here under the same slug. It is still a mapping: meta
			// that referenced this term by its source id has to end up
			// pointing at the local one.
			$this->map->add( Reference_Hint::TYPE_TERM . ':' . $taxonomy, $old_id, (int) $existing->term_id );
			return;
		}

		$parent      = isset( $term['parent_slug'] ) ? (string) $term['parent_slug'] : '';
		$parent_term = '' === $parent ? null : get_term_by( 'slug', $parent, $taxonomy );

		$created = wp_insert_term(
			wp_slash( isset( $term['name'] ) ? (string) $term['name'] : $slug ),
			$taxonomy,
			array(
				'slug'        => $slug,
				'description' => wp_slash( isset( $term['description'] ) ? (string) $term['description'] : '' ),
				'parent'      => $parent_term instanceof \WP_Term ? $parent_term->term_id : 0,
			)
		);

		if ( ! is_wp_error( $created ) ) {
			$this->restore->record_created_term( $taxonomy, (int) $created['term_id'] );
			$this->map->add( Reference_Hint::TYPE_TERM . ':' . $taxonomy, $old_id, (int) $created['term_id'] );
			$this->created_terms[ $old_id ] = (int) $created['term_id'];
		}
	}

	/**
	 * The hints that apply: the module's, then those the package carries.
	 *
	 * The package's are another plugin's (Module::global_reference_hints()),
	 * applied on the source site; this site may not have that plugin's fields.
	 *
	 * @since 0.4.0
	 *
	 * @return array<string,string>
	 */
	private function hints(): array {
		return $this->module->reference_hints() + $this->package->hints();
	}

	/**
	 * The hint rules for one meta key.
	 *
	 * Hint keys may address a path inside a value, so they are grouped by the
	 * meta key they start with: one meta value can carry more than one
	 * reference in different places.
	 *
	 * @since 0.4.0
	 *
	 * @param string $key Meta key.
	 * @param string $set `post` for the post hints, `term` for the term hints.
	 * @return array<int,array{segments:string[],hint:Reference_Hint}>
	 */
	private function rules_for( string $key, string $set = 'post' ): array {
		if ( ! isset( $this->rules[ $set ] ) ) {
			$this->rules[ $set ] = array();

			$hints = 'term' === $set ? $this->module->term_reference_hints() + $this->package->hints() : $this->hints();

			foreach ( $hints as $hint_key => $notation ) {
				$parsed = Hint_Path::split( (string) $hint_key );
				$hint   = Reference_Hint::from( (string) $notation );

				if ( $hint instanceof Reference_Hint ) {
					$this->rules[ $set ][ $parsed['key'] ][] = array(
						'segments' => $parsed['segments'],
						'hint'     => $hint,
					);
				}
			}
		}

		$rules = $this->rules[ $set ][ $key ] ?? array();

		foreach ( $this->rules[ $set ] as $hint_key => $patterned ) {
			if ( (string) $hint_key !== $key && Hint_Path::matches( (string) $hint_key, $key ) ) {
				$rules = array_merge( $rules, $patterned );
			}
		}

		return $rules;
	}

	/**
	 * Every source id the package can resolve on its own.
	 *
	 * @since 0.1.0
	 *
	 * @param array<int,array<string,mixed>> $posts Post records.
	 * @param array<int,array<string,mixed>> $media Media records.
	 * @return array<int,bool> Keyed by source id.
	 */
	private function ids_in_package( array $posts, array $media ): array {
		$ids = array();

		foreach ( array_merge( $posts, $media ) as $record ) {
			if ( isset( $record['id'] ) ) {
				$ids[ (int) $record['id'] ] = true;
			}
		}

		return $ids;
	}

	/**
	 * Ids a record references that neither the package nor this site can supply.
	 *
	 * @since 0.1.0
	 * @since 0.3.0 Reads `<id>_<number>` under a suffixed hint.
	 * @since 0.4.0 Applies the package's hints and `#` hint keys.
	 *
	 * @param array<string,mixed> $record   One post record.
	 * @param array<int,bool>     $in_scope Ids the package carries.
	 * @return int[]
	 */
	private function unresolvable_ids( array $record, array $in_scope ): array {
		$meta    = isset( $record['meta'] ) && is_array( $record['meta'] ) ? $record['meta'] : array();
		$missing = array();

		foreach ( array_keys( $meta ) as $key ) {
			foreach ( $this->rules_for( (string) $key ) as $rule ) {
				$hint = $rule['hint'];

				// Term hints resolve against terms, not the package's post ids.
				if ( ! $hint->reports_unresolved() || Reference_Hint::TYPE_TERM === $hint->type() ) {
					continue;
				}

				foreach ( (array) $meta[ $key ] as $value ) {
					foreach ( Hint_Path::collect_at( $value, $rule['segments'], $hint->is_suffixed() ) as $id ) {
						if ( ! isset( $in_scope[ $id ] ) ) {
							$missing[] = $id;
						}
					}
				}
			}
		}

		return array_values( array_unique( $missing ) );
	}

	/**
	 * Whether this run may write site-wide data: settings, orders, customers.
	 *
	 * A per-object check means the run is held to the importing user's caps,
	 * which may be an editor's. Site-wide data is an administrator's.
	 *
	 * @since 0.1.0
	 *
	 * @return bool
	 */
	private function may_write_site(): bool {
		return null === $this->can_write || current_user_can( 'manage_options' );
	}

	/**
	 * Whether this run may create or assign terms in a taxonomy.
	 *
	 * @since 0.1.0
	 *
	 * @param string $taxonomy Taxonomy name.
	 * @param string $cap      'edit_terms' or 'assign_terms'.
	 * @return bool
	 */
	private function may_use_taxonomy( string $taxonomy, string $cap ): bool {
		if ( null === $this->can_write ) {
			return true;
		}

		$object = get_taxonomy( $taxonomy );

		return $object instanceof \WP_Taxonomy && current_user_can( $object->cap->$cap );
	}

	/**
	 * Meta a package may never write: core's file and lock bookkeeping, and
	 * this plugin's own markers. A forged _wp_attached_file would point an
	 * attachment at any file in uploads, which deleting it then removes.
	 *
	 * @since 0.1.0
	 *
	 * @param string $key Meta key.
	 * @return bool
	 */
	private static function is_protected_meta( string $key ): bool {
		return in_array( $key, array( '_wp_attached_file', '_wp_attachment_metadata', '_wp_attachment_backup_sizes', '_edit_lock', '_edit_last', '_wp_trash_meta_status', '_wp_trash_meta_time', '_wp_desired_post_slug' ), true )
			|| 0 === strpos( $key, '_transtrix_' );
	}

	/**
	 * A human label for a record, for the report.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string,mixed> $record One post record.
	 * @return string
	 */
	private function label( array $record ): string {
		$title = isset( $record['post_title'] ) ? html_entity_decode( (string) $record['post_title'], ENT_QUOTES, 'UTF-8' ) : '';

		return '' === $title ? (string) ( $record['id'] ?? '?' ) : $title;
	}
}
