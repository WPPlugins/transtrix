/**
 * Build config: one entry, one bundle, nothing clever.
 *
 * @package
 */

const defaults = require( '@wordpress/scripts/config/webpack.config' );
const path = require( 'path' );

module.exports = {
	...defaults,
	entry: {
		admin: path.resolve( __dirname, 'assets/admin/src/index.js' ),
	},
	output: {
		...defaults.output,
		path: path.resolve( __dirname, 'dist' ),
	},
};
