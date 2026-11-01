import styled from '@emotion/styled';
import theme from '../styles/theme';
import Icon from './Icon';

const TONES = {
	new: { fg: theme.status.new.fg, icon: 'plus-circle' },
	update: { fg: theme.status.update.fg, icon: 'arrow-path' },
	skip: { fg: theme.status.skip.fg, icon: 'minus-circle' },
	danger: { fg: theme.status.danger.fg, icon: 'warning' },
	ok: { fg: theme.status.ok.fg, icon: 'check-circle' },
};

const StatTile = ( { label, value, hint, tone = 'skip', icon } ) => {
	const spec = TONES[ tone ] || TONES.skip;

	return (
		<Tile style={ { borderTopColor: spec.fg } }>
			<span className="n">{ value }</span>
			<span className="l" style={ { color: spec.fg } }>
				<Icon name={ icon || spec.icon } size={ 14 } />
				{ label }
			</span>
			{ hint && <p className="h">{ hint }</p> }
		</Tile>
	);
};

export const StatGrid = styled.div`
	display: grid;
	grid-template-columns: repeat(
		${ ( props ) => props.columns || 4 },
		minmax( 0, 1fr )
	);
	gap: ${ theme.space.s3 };

	@media ( max-width: ${ theme.breakpoints.medium } ) {
		grid-template-columns: repeat( 2, minmax( 0, 1fr ) );
	}

	@media ( max-width: ${ theme.breakpoints.small } ) {
		grid-template-columns: 1fr;
	}
`;

const Tile = styled.div`
	background: ${ theme.colors.card };
	border: 1px solid ${ theme.colors.border };
	border-top: 3px solid ${ theme.colors.borderStrong };
	border-radius: ${ theme.radius };
	padding: ${ theme.space.s4 };

	.n {
		display: block;
		font-family: ${ theme.font.mono };
		font-size: 28px;
		font-weight: 600;
		line-height: 1.1;
		letter-spacing: -0.02em;
		color: ${ theme.colors.primary };
	}

	.l {
		display: flex;
		align-items: center;
		gap: 5px;
		margin-top: ${ theme.space.s2 };
		font-size: 12.5px;
		font-weight: 600;
	}

	.h {
		margin: ${ theme.space.s1 } 0 0;
		font-size: 12px;
		font-weight: 400;
		color: ${ theme.colors.mutedFg };
	}
`;

export default StatTile;
