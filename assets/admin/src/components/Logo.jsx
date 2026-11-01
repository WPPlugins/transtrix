import styled from '@emotion/styled';
import theme from '../styles/theme';

/**
 * The Transtrix logo: two glossy cubes trading places. Drawn inline so it stays
 * crisp at any size and never needs a request. Source of truth for the shape:
 * docs/prototype/logos/marks.js.
 */

const K = 0.866;
const P = ( i, j, k ) => [ K * ( i - j ), 0.5 * ( i + j ) - k ];
const round = ( v ) => Math.round( v * 100 ) / 100;
const pts = ( list ) =>
	list.map( ( [ x, y ] ) => `${ round( x ) },${ round( y ) }` ).join( ' ' );

const SKY = { t: '#7DD3FC', l: '#0EA5E9', r: '#0369A1' };
const TILES = {
	dark: {
		bg: [ '#1E293B', '#0F172A' ],
		line: '#E2E8F0',
		second: { t: '#FFFFFF', l: '#E2E8F0', r: '#94A3B8' },
	},
	light: {
		bg: [ '#FFFFFF', '#EFF6FB' ],
		line: '#0F172A',
		second: { t: '#475569', l: '#1E293B', r: '#0F172A' },
	},
};
// No tile: the light-tile colours drawn straight onto the page.
TILES.none = { ...TILES.light, bg: null, second: TILES.dark.second };

const Cube = ( { x, y, s, color } ) => {
	const top = pts( [
		P( 0, 0, s ),
		P( s, 0, s ),
		P( s, s, s ),
		P( 0, s, s ),
	] );
	const left = pts( [
		P( 0, s, s ),
		P( s, s, s ),
		P( s, s, 0 ),
		P( 0, s, 0 ),
	] );
	const right = pts( [
		P( s, s, s ),
		P( s, 0, s ),
		P( s, 0, 0 ),
		P( s, s, 0 ),
	] );

	return (
		<g transform={ `translate(${ x } ${ y })` }>
			<ellipse
				cy={ s * 0.5 + 1.5 }
				rx={ K * s }
				ry={ s * 0.54 }
				fill="#000"
				opacity=".45"
				filter="url(#tx-blur)"
			/>
			<polygon points={ left } fill={ color.l } />
			<polygon points={ left } fill="url(#tx-gloss-side)" />
			<polygon points={ right } fill={ color.r } />
			<polygon points={ right } fill="url(#tx-shade)" />
			<polygon points={ top } fill={ color.t } />
			<polygon points={ top } fill="url(#tx-gloss-top)" />
			<polyline
				points={ pts( [ P( 0, s, s ), P( s, s, s ), P( s, 0, s ) ] ) }
				fill="none"
				stroke="#fff"
				strokeOpacity=".6"
				strokeWidth=".8"
				strokeLinejoin="round"
			/>
			<line y2={ s } stroke="#fff" strokeOpacity=".35" strokeWidth=".8" />
		</g>
	);
};

const Dot = ( { x, y, line, animate } ) => (
	<>
		<circle
			cx={ x }
			cy={ y }
			r="3.2"
			fill="none"
			stroke={ line }
			strokeWidth="1.8"
		/>
		<circle cx={ x } cy={ y } r="1.4" fill={ SKY.t }>
			{ /* A small pulse each time the cubes land. */ }
			{ animate && (
				<animate
					attributeName="r"
					values="1.4;1.4;2.6;1.4;1.4;2.6;1.4"
					keyTimes="0;.43;.48;.56;.93;.98;1"
					dur="4.4s"
					repeatCount="indefinite"
				/>
			) }
		</circle>
	</>
);

/*
 * The animated swap, from docs/prototype/logos/marks.js. One 4.4s cycle: rest,
 * swap, rest, swap back. Each cube rides one closed loop, bowed wide enough
 * that the two never overlap mid-swap.
 */
const LOOP_A = 'M20 23.5Q50.9 13.9 44 45.5Q13.1 55.1 20 23.5';
const LOOP_B = 'M44 45.5Q13.1 55.1 20 23.5Q50.9 13.9 44 45.5';

const Moving = ( { path, children } ) => (
	<g>
		{ children }
		<animateMotion
			path={ path }
			keyPoints="0;0;.5;.5;1;1"
			keyTimes="0;.18;.43;.68;.93;1"
			calcMode="spline"
			keySplines="0 0 1 1;.65 0 .35 1;0 0 1 1;.65 0 .35 1;0 0 1 1"
			dur="4.4s"
			repeatCount="indefinite"
		/>
	</g>
);

// SMIL ignores CSS media queries, so reduced motion is checked here.
const prefersReducedMotion = () =>
	!! window.matchMedia?.( '(prefers-reduced-motion: reduce)' ).matches;

/**
 * @param {Object}  props
 * @param {number}  props.size    Pixel size.
 * @param {string}  props.tile    'dark' (default), 'light', or 'none' (no tile, cropped to the artwork).
 * @param {string}  props.label   Accessible name; omit when text next to it already names the plugin.
 * @param {boolean} props.animate Cubes trade places on a loop; still when the viewer prefers reduced motion.
 */
const Logo = ( { size = 40, tile = 'dark', label, animate = false } ) => {
	const t = TILES[ tile ] || TILES.dark;
	const bgId = `tx-bg-${ tile }`;
	const moving = animate && ! prefersReducedMotion();

	return (
		<svg
			// Moving cubes swing past the cropped box, so they get the full one.
			viewBox={ t.bg || moving ? '0 0 64 64' : '8 10 48 48' }
			width={ size }
			height={ size }
			role={ label ? 'img' : undefined }
			aria-label={ label }
			aria-hidden={ label ? undefined : 'true' }
			focusable="false"
			style={ { display: 'block', flex: 'none' } }
		>
			<defs>
				{ t.bg && (
					<linearGradient id={ bgId } x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor={ t.bg[ 0 ] } />
						<stop offset="1" stopColor={ t.bg[ 1 ] } />
					</linearGradient>
				) }
				<linearGradient id="tx-gloss-top" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#fff" stopOpacity=".6" />
					<stop offset="1" stopColor="#fff" stopOpacity=".05" />
				</linearGradient>
				<linearGradient id="tx-gloss-side" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#fff" stopOpacity=".28" />
					<stop offset="1" stopColor="#fff" stopOpacity="0" />
				</linearGradient>
				<linearGradient id="tx-shade" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#000" stopOpacity=".05" />
					<stop offset="1" stopColor="#000" stopOpacity=".3" />
				</linearGradient>
				<filter
					id="tx-blur"
					x="-50%"
					y="-50%"
					width="200%"
					height="200%"
				>
					<feGaussianBlur stdDeviation="1.6" />
				</filter>
			</defs>
			{ t.bg && (
				<>
					<rect
						width="64"
						height="64"
						rx="14"
						fill={ `url(#${ bgId })` }
					/>
					<rect
						x="1"
						y="1"
						width="62"
						height="30"
						rx="13"
						fill="#fff"
						opacity=".06"
					/>
					<rect
						x=".5"
						y=".5"
						width="63"
						height="63"
						rx="13.5"
						fill="none"
						stroke={ 'light' === tile ? '#0F172A' : '#fff' }
						strokeOpacity=".1"
					/>
				</>
			) }
			<g
				fill="none"
				stroke={ t.line }
				strokeWidth="3"
				strokeLinecap="round"
				strokeLinejoin="round"
			>
				<path d="M34 13H42A8 8 0 0 1 50 21V29" />
				<path d="M46 25.5 50 29.5 54 25.5" />
				<path d="M30 55H22A8 8 0 0 1 14 47V39" />
				<path d="M10 42.5 14 38.5 18 42.5" />
				{ /* Arrows step aside while the cubes travel, then come back. */ }
				{ moving && (
					<animate
						attributeName="opacity"
						values="1;1;0;0;1;1;0;0;1;1"
						keyTimes="0;.18;.22;.39;.43;.68;.72;.89;.93;1"
						dur="4.4s"
						repeatCount="indefinite"
					/>
				) }
			</g>
			<Dot x={ 32 } y={ 34 } line={ t.line } animate={ moving } />
			{ moving ? (
				<>
					<Moving path={ LOOP_A }>
						<Cube x={ 0 } y={ 0 } s={ 11 } color={ SKY } />
					</Moving>
					<Moving path={ LOOP_B }>
						<Cube x={ 0 } y={ 0 } s={ 11 } color={ t.second } />
					</Moving>
				</>
			) : (
				<>
					<Cube x={ 20 } y={ 23.5 } s={ 11 } color={ SKY } />
					<Cube x={ 44 } y={ 45.5 } s={ 11 } color={ t.second } />
				</>
			) }
		</svg>
	);
};

/**
 * Logo plus the name: "Trans" in the brand sky, "trix" in ink. The name is real
 * text, so it reads correctly to screen readers and never needs outlining.
 *
 * @param {Object} props
 * @param {number} props.size Logo pixel size.
 */
export const LogoLockup = ( { size = 40 } ) => (
	<Lockup>
		<Logo size={ size } tile="none" />
		<span>
			<span className="trans">Trans</span>trix
		</span>
	</Lockup>
);

const Lockup = styled.span`
	display: inline-flex;
	align-items: center;
	gap: 10px;
	font-size: 22px;
	font-weight: 700;
	letter-spacing: -0.02em;
	color: ${ theme.colors.primary };

	.trans {
		color: #0284c7;
	}
`;

export default Logo;
