import styled from '@emotion/styled';
import theme from '../styles/theme';

const Card = styled.section`
	background: ${ theme.colors.card };
	border: 1px solid ${ theme.colors.border };
	border-radius: ${ theme.radiusLg };
	box-shadow: ${ theme.shadow };
	padding: ${ theme.space.s5 };
	min-width: 0;
	overflow-wrap: anywhere;
	transition:
		box-shadow ${ theme.ease },
		border-color ${ theme.ease };

	&:hover {
		box-shadow: ${ theme.shadowLift };
		border-color: ${ theme.colors.borderStrong };
	}

	> h2:first-of-type,
	> h3:first-of-type {
		margin-top: 0;
	}
`;

export default Card;
