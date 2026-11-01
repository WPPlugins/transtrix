import styled from '@emotion/styled';
import theme from '../styles/theme';
import Icon from './Icon';
import { CloseX } from './Modal';

const TONES = {
	info: {
		color: theme.colors.accent,
		wash: theme.colors.accentWash,
		icon: 'info',
	},
	warn: {
		color: theme.status.update.fg,
		wash: theme.status.update.wash,
		icon: 'warning',
	},
	danger: {
		color: theme.status.danger.fg,
		wash: theme.status.danger.wash,
		icon: 'warning',
	},
	ok: {
		color: theme.status.ok.fg,
		wash: theme.status.ok.wash,
		icon: 'check-circle',
	},
	quiet: {
		color: theme.status.skip.fg,
		wash: theme.status.skip.wash,
		icon: 'info',
	},
	tip: {
		color: theme.colors.primarySoft,
		wash: theme.colors.card,
		icon: 'puzzle',
	},
};

// onDismiss: shows a close button at the right; the parent decides what hiding means.
const Notice = ( { tone = 'quiet', icon, onDismiss, children, ...rest } ) => {
	const spec = TONES[ tone ] || TONES.quiet;

	return (
		<Wrap
			style={ {
				'--transtrix-notice-color': spec.color,
				'--transtrix-notice-wash': spec.wash,
			} }
			data-dismissible={ onDismiss ? 'yes' : undefined }
			{ ...rest }
		>
			<Tile>
				<Icon name={ icon || spec.icon } size={ 15 } />
			</Tile>
			<div>{ children }</div>
			{ onDismiss && <CloseX onClick={ onDismiss } /> }
		</Wrap>
	);
};

const Wrap = styled.div`
	position: relative;
	display: flex;
	align-items: flex-start;
	gap: ${ theme.space.s3 };
	padding: ${ theme.space.s3 } ${ theme.space.s4 };
	border: 1px solid
		color-mix( in srgb, var( --transtrix-notice-color ) 35%, transparent );
	border-radius: ${ theme.radiusLg };
	background: var( --transtrix-notice-wash );
	line-height: 1.6;
	margin-bottom: ${ theme.space.s4 };

	&[data-dismissible] {
		padding-right: 52px;
	}

	p {
		margin: 0;
	}

	p + p {
		margin-top: ${ theme.space.s2 };
		color: ${ theme.colors.mutedFg };
	}

	strong {
		color: ${ theme.colors.primary };
		font-weight: 600;
	}

	/* Id-scoped to outrank the global app link colour. */
	#transtrix-app & a {
		color: var( --transtrix-notice-color );
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 2px;
	}
`;

// Solid tile in the tone colour, white glyph.
const Tile = styled.span`
	display: grid;
	place-items: center;
	flex: none;
	width: 24px;
	height: 24px;
	border-radius: ${ theme.radius };
	background: var( --transtrix-notice-color );
	color: #fff;
`;

export default Notice;
