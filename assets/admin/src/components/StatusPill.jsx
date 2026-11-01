import styled from '@emotion/styled';
import theme from '../styles/theme';
import Icon from './Icon';
import { __ } from '@wordpress/i18n';

/**
 * Colour is never the only signal: every pill is colour + icon + word.
 */
const TONES = {
	new: {
		fg: theme.status.new.fg,
		wash: theme.status.new.wash,
		border: '#CFE4F1',
		icon: 'plus-circle',
	},
	update: {
		fg: theme.status.update.fg,
		wash: theme.status.update.wash,
		border: '#F2DFC4',
		icon: 'arrow-path',
	},
	skip: {
		fg: theme.status.skip.fg,
		wash: theme.status.skip.wash,
		border: theme.colors.border,
		icon: 'minus-circle',
	},
	danger: {
		fg: theme.status.danger.fg,
		wash: theme.status.danger.wash,
		border: '#F5CFCF',
		icon: 'warning',
	},
	ok: {
		fg: theme.status.ok.fg,
		wash: theme.status.ok.wash,
		border: '#C9EBD4',
		icon: 'check-circle',
	},
};

const STATUS = {
	complete: { tone: 'ok', label: __( 'Complete', 'transtrix' ) },
	running: { tone: 'new', label: __( 'Running', 'transtrix' ) },
	queued: { tone: 'skip', label: __( 'Queued', 'transtrix' ) },
	failed: { tone: 'danger', label: __( 'Failed', 'transtrix' ) },
	cancelled: {
		tone: 'skip',
		label: __( 'Cancelled', 'transtrix' ),
	},
	'rolled-back': {
		tone: 'update',
		label: __( 'Undone', 'transtrix' ),
		icon: 'undo',
	},
	create: { tone: 'new', label: __( 'New', 'transtrix' ) },
	created: { tone: 'ok', label: __( 'Created', 'transtrix' ) },
	update: { tone: 'update', label: __( 'Update', 'transtrix' ) },
	updated: { tone: 'ok', label: __( 'Updated', 'transtrix' ) },
	skip: { tone: 'skip', label: __( 'Skip', 'transtrix' ) },
	skipped: { tone: 'skip', label: __( 'Skipped', 'transtrix' ) },
	conflict: {
		tone: 'danger',
		label: __( 'Already exists', 'transtrix' ),
	},
	media: { tone: 'new', label: __( 'Media', 'transtrix' ) },
};

const StatusPill = ( { status, tone, icon, children } ) => {
	const spec = STATUS[ status ] || {};
	const colours = TONES[ tone || spec.tone || 'skip' ];

	return (
		<Pill
			style={ {
				color: colours.fg,
				background: colours.wash,
				borderColor: colours.border,
			} }
		>
			<Icon name={ icon || spec.icon || colours.icon } size={ 13 } />
			{ children || spec.label || status || '' }
		</Pill>
	);
};

const Pill = styled.span`
	display: inline-flex;
	align-items: center;
	gap: 5px;
	padding: 2px 9px 2px 7px;
	border-radius: ${ theme.radiusPill };
	border: 1px solid transparent;
	font-size: 12px;
	font-weight: 600;
	white-space: nowrap;
`;

export default StatusPill;
