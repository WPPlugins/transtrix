import { config_ } from '../api/client';
import Logo from './Logo';

const MARKS = {};
// The WordPress "W" mark, for the whole site. Trademark of the WordPress
// Foundation; used here only to say "this is your WordPress site".
MARKS.wordpress = (
	<>
		<circle cx="36" cy="36" r="36" fill="#fff" />
		<g transform="translate(6 6) scale(2.5)" fill="#21759B">
			<path d="M21.469 6.825c.84 1.537 1.318 3.3 1.318 5.175 0 3.979-2.156 7.456-5.363 9.325l3.295-9.527c.615-1.54.82-2.771.82-3.864 0-.405-.026-.78-.07-1.11m-7.981.105c.647-.03 1.232-.105 1.232-.105.582-.075.514-.93-.067-.899 0 0-1.755.135-2.88.135-1.064 0-2.85-.15-2.85-.15-.585-.03-.661.855-.075.885 0 0 .54.061 1.125.09l1.68 4.605-2.37 7.08L5.354 6.9c.649-.03 1.234-.1 1.234-.1.585-.075.516-.93-.065-.896 0 0-1.746.138-2.874.138-.2 0-.438-.008-.69-.015C4.911 3.15 8.235 1.215 12 1.215c2.809 0 5.365 1.072 7.286 2.833-.046-.003-.091-.009-.141-.009-1.06 0-1.812.923-1.812 1.914 0 .89.513 1.643 1.06 2.531.411.72.89 1.643.89 2.977 0 .915-.354 1.994-.821 3.479l-1.075 3.585-3.9-11.61.001.014zM12 22.784c-1.059 0-2.081-.153-3.048-.437l3.237-9.406 3.315 9.087c.024.053.05.101.078.149-1.12.393-2.325.609-3.582.609M1.211 12c0-1.564.336-3.05.935-4.39L7.29 21.709C3.694 19.96 1.212 16.271 1.211 12M12 0C5.385 0 0 5.385 0 12s5.385 12 12 12 12-5.385 12-12S18.615 0 12 0" />
		</g>
	</>
);

MARKS[ 'wp-core' ] = MARKS.wordpress;
MARKS.core = MARKS.wordpress;
MARKS[ 'full-site' ] = MARKS.wordpress;

/**
 * Plugin logos, as published on each plugin's WordPress.org page. Bundled under
 * assets/admin/logos so the admin never calls out to wordpress.org.
 */
const FILES = {
	wptravelengine: 'wp-travel-engine.png',
	'wp-travel-engine': 'wp-travel-engine.png',
	woocommerce: 'woocommerce.svg',
	edd: 'easy-digital-downloads.svg',
	acf: 'advanced-custom-fields.svg',
};

/**
 * The mark for a content source: the module's own logo; for WordPress
 * content, this site's logo when it has one, otherwise the plugin's.
 *
 * @param {Object} props
 * @param {string} props.moduleId Module id.
 * @param {number} props.size     Pixel size.
 */
const SourceLogo = ( { moduleId, size = 72 } ) => {
	if ( FILES[ moduleId ] && config_.logosUrl ) {
		return (
			<img
				src={ config_.logosUrl + FILES[ moduleId ] }
				alt=""
				width={ size }
				height={ size }
				style={ {
					display: 'block',
					margin: '0 auto',
					borderRadius: Math.round( size * 0.22 ),
				} }
			/>
		);
	}

	if ( ! MARKS[ moduleId ] && config_.siteLogo ) {
		return (
			<img
				src={ config_.siteLogo }
				alt=""
				width={ size }
				height={ size }
				style={ {
					display: 'block',
					margin: '0 auto',
					borderRadius: 16,
					objectFit: 'contain',
				} }
			/>
		);
	}

	if ( ! MARKS[ moduleId ] ) {
		return (
			<div style={ { width: size, margin: '0 auto' } }>
				<Logo size={ size } />
			</div>
		);
	}

	return (
		<svg
			viewBox="0 0 72 72"
			width={ size }
			height={ size }
			aria-hidden="true"
			style={ { display: 'block', margin: '0 auto' } }
		>
			{ MARKS[ moduleId ] }
		</svg>
	);
};

export default SourceLogo;
