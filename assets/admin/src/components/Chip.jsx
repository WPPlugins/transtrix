import styled from '@emotion/styled';
import theme from '../styles/theme';

const Chip = styled.span`
	display: inline-block;
	padding: 5px 10px;
	border-radius: ${ theme.radiusSm };
	font-size: 13px;
	line-height: 1.4;
	white-space: nowrap;
	background: #f1f5f9;
	color: ${ theme.colors.mutedFg };
	border: 1px solid ${ theme.colors.border };

	b {
		margin-right: 4px;
		font-weight: 700;
		color: ${ theme.colors.primary };
	}
`;

export const Mono = styled.span`
	font-family: ${ theme.font.mono };
	font-size: 12.5px;
	color: ${ theme.colors.mutedFg };
`;

export default Chip;
