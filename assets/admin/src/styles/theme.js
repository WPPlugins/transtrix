/**
 * Design tokens, taken verbatim from docs/prototype/assets/transtrix-prototype.css.
 *
 * These are already decided and verified. Changing a value here is a redesign,
 * which is a later plan — never part of the port.
 */
export const theme = {
	colors: {
		primary: '#0F172A',
		primarySoft: '#1E293B',
		onPrimary: '#FFFFFF',
		accent: '#0369A1',
		accentDark: '#075985',
		accentWash: '#EFF6FB',
		bg: '#F8FAFC',
		card: '#FFFFFF',
		fg: '#020617',
		muted: '#E8ECF1',
		mutedFg: '#475569',
		border: '#E2E8F0',
		borderStrong: '#CBD5E1',
	},
	status: {
		new: { fg: '#0369A1', wash: '#EFF6FB' },
		update: { fg: '#B45309', wash: '#FEF6EC' },
		skip: { fg: '#64748B', wash: '#F1F5F9' },
		danger: { fg: '#DC2626', wash: '#FEF2F2' },
		ok: { fg: '#15803D', wash: '#F0FDF4' },
	},
	space: {
		s1: '4px',
		s2: '8px',
		s3: '12px',
		s4: '16px',
		s5: '24px',
		s6: '32px',
	},
	radiusSm: '4px',
	radius: '6px',
	radiusLg: '8px',
	radiusPill: '999px',
	shadow: '0 1px 2px rgba(15, 23, 42, .06)',
	shadowLift: '0 4px 12px rgba(15, 23, 42, .10)',
	font: {
		sans: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
		mono: 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace',
	},
	ease: '200ms cubic-bezier(.2, 0, .2, 1)',
	breakpoints: {
		wide: '1200px',
		medium: '960px',
		small: '782px',
	},
};

export default theme;
