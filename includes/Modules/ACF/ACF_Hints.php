<?php
/**
 * Where Advanced Custom Fields keeps its references.
 *
 * @package Transtrix
 */

namespace Transtrix\Modules\ACF;

defined( 'ABSPATH' ) || exit;

/**
 * Reference hints read off a site's ACF field definitions.
 *
 * ACF stores each value under the field's name, so which meta keys hold ids
 * depends on the fields a site defines. Sub-fields of a group are stored as
 * `{group}_{sub}`, rows of a repeater or flexible content field as
 * `{field}_{row}_{sub}`, which the `#` in a hint key matches.
 *
 * @since 0.4.0
 */
class ACF_Hints {

	/**
	 * Field type => notation, for the types that store ids.
	 *
	 * User fields are left out: users are not mapped when posts move, so the
	 * ids would be reported missing on every import.
	 */
	const NOTATIONS = array(
		'image'        => 'attachment',
		'file'         => 'attachment',
		'gallery'      => 'attachment[]',
		'post_object'  => 'post[]',
		'page_link'    => 'post[]',
		'relationship' => 'post[]',
	);

	/**
	 * Hints for a list of fields, sub-fields included.
	 *
	 * When two fields share a name, the first one wins.
	 *
	 * @param array<int,array<string,mixed>> $fields Fields as acf_get_fields() returns them.
	 * @param string                         $prefix Meta key prefix of the parent field.
	 * @return array<string,string>
	 */
	public static function from_fields( array $fields, string $prefix = '' ): array {
		$hints = array();

		foreach ( $fields as $field ) {
			$name = isset( $field['name'] ) ? (string) $field['name'] : '';
			$type = isset( $field['type'] ) ? (string) $field['type'] : '';

			// The hint syntax reads `.` as a path and `#` as a row number.
			if ( '' === $name || false !== strpbrk( $name, '.#' ) ) {
				continue;
			}

			$key = $prefix . $name;

			if ( isset( self::NOTATIONS[ $type ] ) ) {
				$hints += array( $key => self::NOTATIONS[ $type ] );
			} elseif ( 'taxonomy' === $type && ! empty( $field['taxonomy'] ) ) {
				$hints += array( $key => 'term:' . $field['taxonomy'] . '[]' );
			} elseif ( 'group' === $type ) {
				$hints += self::from_fields( (array) ( $field['sub_fields'] ?? array() ), $key . '_' );
			} elseif ( 'repeater' === $type ) {
				$hints += self::from_fields( (array) ( $field['sub_fields'] ?? array() ), $key . '_#_' );
			} elseif ( 'flexible_content' === $type ) {
				foreach ( (array) ( $field['layouts'] ?? array() ) as $layout ) {
					$hints += self::from_fields( (array) ( $layout['sub_fields'] ?? array() ), $key . '_#_' );
				}
			}
		}

		return $hints;
	}
}
