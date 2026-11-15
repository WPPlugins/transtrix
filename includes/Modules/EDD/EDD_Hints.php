<?php
/**
 * Where Easy Digital Downloads keeps its references.
 *
 * @package Transtrix
 */

namespace Transtrix\Modules\EDD;

defined( 'ABSPATH' ) || exit;

/**
 * The reference map, and nothing else.
 *
 * Price option ids are not here on purpose: they are the keys of a download's
 * own `edd_variable_prices`, so they mean the same thing on every site as long
 * as that array travels unchanged.
 *
 * @since 0.3.0
 */
class EDD_Hints {

	/**
	 * Meta key (optionally with a path) => reference type.
	 *
	 * @since 0.3.0
	 *
	 * @return array<string,string>
	 */
	public static function all(): array {
		return array(
			'_thumbnail_id'                      => 'attachment',
			// One row per file: its name, URL, attachment and price condition.
			'edd_download_files.*.attachment_id' => 'attachment',
			'edd_download_files.*.file'          => 'attachment_url',
			// A bundle lists `"123"` or `"123_2"`: download 123, price option 2.
			'_edd_bundled_products.*'            => 'post^',
		);
	}
}
