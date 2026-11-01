/**
 * The app owns its canvas: wp-admin supplies the chrome, nothing else.
 */
import { Global, css } from '@emotion/react';
import theme from './theme';

const GlobalStyles = () => (
	<Global
		styles={ css`
			/* This stylesheet loads on our screen only, so wp-admin's gutters are
			   ours to remove: the app is the canvas, edge to edge. */
			#wpcontent {
				padding-left: 0;
			}

			#wpbody-content {
				padding-bottom: 0;
			}

			#wpbody-content > .wrap:empty,
			#wpbody-content > .clear {
				display: none;
			}

			/* Colored toasts in our status palette, not toastify's pastels. */
			:root {
				--toastify-color-success: ${ theme.status.ok.fg };
				--toastify-color-error: ${ theme.status.danger.fg };
				--toastify-color-info: ${ theme.status.new.fg };
				--toastify-color-warning: ${ theme.status.update.fg };
			}

			#transtrix-app {
				margin: 0;
				min-height: calc( 100vh - 32px );
				background: ${ theme.colors.bg };
				color: ${ theme.colors.fg };
				font-family: ${ theme.font.sans };
				font-size: 14px;
				line-height: 1.5;
			}

			#transtrix-app *,
			#transtrix-app *::before,
			#transtrix-app *::after {
				box-sizing: border-box;
			}

			#transtrix-app a:not( [data-variant] ) {
				color: ${ theme.colors.accent };
				text-decoration: none;
			}

			#transtrix-app a:not( [data-variant] ):hover {
				color: ${ theme.colors.accentDark };
			}

			/* Underline on hover belongs to prose links only — never to tabs,
			   buttons or anything that already reads as a control. */
			#transtrix-app :where( p, li, td, dd, caption ) a:hover {
				text-decoration: underline;
			}

			/* wp-admin paints a blue box-shadow ring on every focused control.
			   Ours is the outline below, and only for keyboard focus. */
			#transtrix-app a:focus,
			#transtrix-app button:focus,
			#transtrix-app input:focus,
			#transtrix-app select:focus {
				box-shadow: none;
				outline: none;
			}

			#transtrix-app :focus-visible {
				outline: 2px solid ${ theme.colors.accent };
				outline-offset: 2px;
				border-radius: 3px;
			}

			#transtrix-app input[type='checkbox'],
			#transtrix-app input[type='radio'] {
				accent-color: ${ theme.colors.accent };
			}

			/* Drawn here, not by wp-admin: its radio has an off-centre dot and
			   the focus ring above would square its corners. */
			#transtrix-app input[type='radio'] {
				appearance: none;
				display: inline-grid;
				place-content: center;
				border: 1.5px solid ${ theme.colors.borderStrong };
				border-radius: 50%;
				background: ${ theme.colors.card };
				box-shadow: none;
				cursor: pointer;
				transition: border-color ${ theme.ease };
			}

			#transtrix-app input[type='radio']::before {
				content: '';
				float: none;
				width: 8px;
				height: 8px;
				margin: 0;
				border-radius: 50%;
				background: ${ theme.colors.accent };
				transform: scale( 0 );
				transition: transform ${ theme.ease };
			}

			#transtrix-app input[type='radio']:checked {
				border-color: ${ theme.colors.accent };
			}

			#transtrix-app input[type='radio']:checked::before {
				transform: scale( 1 );
			}

			#transtrix-app input[type='radio']:disabled {
				opacity: 0.5;
				cursor: not-allowed;
			}

			/* Tracking in em, not px, so it scales with each heading's own
			   size instead of being one fixed value for every level. */
			#transtrix-app h1,
			#transtrix-app h2,
			#transtrix-app h3 {
				letter-spacing: -0.01em;
				line-height: 1.3;
			}

			/* wp-admin injects notices above the mount point; keep them off the canvas edge. */
			#wpbody-content > .notice,
			#wpbody-content > .updated,
			#wpbody-content > .error {
				margin: ${ theme.space.s3 } ${ theme.space.s5 };
			}

			@media ( prefers-reduced-motion: reduce ) {
				#transtrix-app * {
					transition: none !important;
					animation: none !important;
				}
			}
		` }
	/>
);

export default GlobalStyles;
