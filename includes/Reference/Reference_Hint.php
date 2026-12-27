<?php
/**
 * Reference hint value object.
 *
 * @package Transtrix
 */

namespace Transtrix\Reference;

defined( 'ABSPATH' ) || exit;

/**
 * What kind of reference a meta key holds.
 *
 * A module author writes the string form ('post[]', 'attachment'); the walker
 * consumes the object form.
 *
 * @since 0.1.0
 */
class Reference_Hint {

	const TYPE_POST       = 'post';
	const TYPE_ATTACHMENT = 'attachment';
	const TYPE_TERM       = 'term';
	const TYPE_USER       = 'user';

	/**
	 * A URL of an attachment's file, rewritten to the imported attachment's URL.
	 */
	const TYPE_ATTACHMENT_URL = 'attachment_url';

	/**
	 * Reference type, one of the TYPE_* constants.
	 *
	 * @var string
	 */
	private $type;

	/**
	 * Whether the meta value holds many ids rather than one.
	 *
	 * @var bool
	 */
	private $is_list;

	/**
	 * Taxonomy a term hint is confined to, or '' for none.
	 *
	 * A bare `term` would match any term id in the map, and ids collide across
	 * taxonomies: WP Travel Engine's pricing category 2 and its `trip_tag`
	 * term 2 are different things that happen to share a number. Naming the
	 * taxonomy is what stops one being rewritten into the other.
	 *
	 * @var string
	 */
	private $taxonomy = '';

	/**
	 * Whether an id may carry a `_<number>` suffix that is kept as written.
	 *
	 * Easy Digital Downloads names "download 123, price option 2" as `123_2`.
	 * The leading number is the id; the suffix is local to that download.
	 *
	 * @var bool
	 */
	private $suffixed = false;

	/**
	 * Whether the ids limit something, so losing one must not lift the limit.
	 *
	 * A coupon restricted to a product that is not on this site is a coupon
	 * for nothing here. Drop the id and it becomes a coupon for everything.
	 *
	 * @since 1.0.0
	 *
	 * @var bool
	 */
	private $limits = false;

	/**
	 * Constructor.
	 *
	 * @since 0.1.0
	 * @since 0.3.0 Takes $suffixed.
	 *
	 * @param string $type     Reference type.
	 * @param bool   $is_list  Whether the value holds a list of ids.
	 * @param string $taxonomy Taxonomy a term hint is confined to, or ''.
	 * @param bool   $suffixed Whether an id may carry a kept `_<number>` suffix.
	 * @param bool   $limits   Whether the ids limit something (see $limits).
	 */
	public function __construct( string $type, bool $is_list = false, string $taxonomy = '', bool $suffixed = false, bool $limits = false ) {
		$this->type     = $type;
		$this->is_list  = $is_list;
		$this->taxonomy = $taxonomy;
		$this->suffixed = $suffixed;
		$this->limits   = $limits;
	}

	/**
	 * Build from the string form a module author writes.
	 *
	 * @since 0.1.0
	 * @since 0.3.0 A trailing `^` on the type ('post^') allows `<id>_<number>`.
	 *
	 * @param string $notation For example 'post[]' or 'attachment'.
	 * @return Reference_Hint|null Null when the type is not recognised.
	 */
	public static function from( string $notation ): ?Reference_Hint {
		$limits   = ( '!' === substr( $notation, -1 ) );
		$notation = $limits ? substr( $notation, 0, -1 ) : $notation;
		$is_list  = ( '[]' === substr( $notation, -2 ) );
		$type     = $is_list ? substr( $notation, 0, -2 ) : $notation;
		$suffixed = ( '^' === substr( $type, -1 ) );
		$type     = $suffixed ? substr( $type, 0, -1 ) : $type;
		$taxonomy = '';

		// term:trip-packages-categories confines a term hint to one taxonomy.
		if ( false !== strpos( $type, ':' ) ) {
			list( $type, $taxonomy ) = explode( ':', $type, 2 );
		}

		$known = array(
			self::TYPE_POST,
			self::TYPE_ATTACHMENT,
			self::TYPE_TERM,
			self::TYPE_USER,
			self::TYPE_ATTACHMENT_URL,
		);

		if ( ! in_array( $type, $known, true ) ) {
			return null;
		}

		if ( '' !== $taxonomy && self::TYPE_TERM !== $type ) {
			return null;
		}

		return new self( $type, $is_list, $taxonomy, $suffixed, $limits );
	}

	/**
	 * The reference type.
	 *
	 * @since 0.1.0
	 *
	 * @return string
	 */
	public function type(): string {
		return $this->type;
	}

	/**
	 * Whether the value holds a list of ids.
	 *
	 * @since 0.1.0
	 *
	 * @return bool
	 */
	public function is_list(): bool {
		return $this->is_list;
	}

	/**
	 * Whether an id may carry a kept `_<number>` suffix.
	 *
	 * @since 0.3.0
	 *
	 * @return bool
	 */
	public function is_suffixed(): bool {
		return $this->suffixed;
	}

	/**
	 * Whether the ids limit something, so an unresolved one must keep matching nothing.
	 *
	 * @since 1.0.0
	 *
	 * @return bool
	 */
	public function limits(): bool {
		return $this->limits;
	}

	/**
	 * The object type used as the Id_Map bucket.
	 *
	 * Attachments are posts: an attachment id and a post id share one id space,
	 * so they must share one map bucket or a remap silently misses.
	 *
	 * @since 0.1.0
	 * @since 0.3.0 Attachment URL hints use the post bucket too.
	 *
	 * @return string
	 */
	public function map_bucket(): string {
		if ( self::TYPE_ATTACHMENT === $this->type || self::TYPE_ATTACHMENT_URL === $this->type ) {
			return self::TYPE_POST;
		}

		if ( self::TYPE_TERM === $this->type && '' !== $this->taxonomy ) {
			return self::TYPE_TERM . ':' . $this->taxonomy;
		}

		return $this->type;
	}

	/**
	 * Whether an id this hint cannot resolve is worth telling the user about.
	 *
	 * A post id that is not in the package is a broken link: a post is only
	 * ever referenced on purpose. A taxonomy-scoped term id is different — it
	 * shares its number space with plain local keys. WP Travel Engine prices a
	 * package against ids that are sometimes `trip-packages-categories` terms
	 * and sometimes just keys, and the export already decided which by
	 * carrying only the real terms. An id that is not in the map is therefore
	 * not a term that went missing; it was never a reference. Warning about it
	 * would bury the real warnings under noise. A list of such ids is only ever
	 * terms, so there an unresolved one is reported.
	 *
	 * @since 0.1.0
	 *
	 * @return bool
	 */
	public function reports_unresolved(): bool {
		return $this->is_list || ! ( self::TYPE_TERM === $this->type && '' !== $this->taxonomy );
	}

	/**
	 * The taxonomy this hint is confined to, or '' when it is not.
	 *
	 * @since 0.1.0
	 *
	 * @return string
	 */
	public function taxonomy(): string {
		return $this->taxonomy;
	}
}
