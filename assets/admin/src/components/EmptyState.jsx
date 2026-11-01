import styled from '@emotion/styled';
import theme from '../styles/theme';
import Icon from './Icon';

const EmptyState = ( { title, description, action, icon = 'archive' } ) => (
	<Wrap>
		<Icon name={ icon } size={ 32 } />
		<h3>{ title }</h3>
		{ description && <p>{ description }</p> }
		{ action }
	</Wrap>
);

const Wrap = styled.div`
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: ${ theme.space.s2 };
	padding: ${ theme.space.s6 };
	text-align: center;
	border: 1px dashed ${ theme.colors.borderStrong };
	border-radius: ${ theme.radiusLg };
	background: ${ theme.colors.card };
	color: ${ theme.colors.mutedFg };

	> svg {
		color: ${ theme.colors.borderStrong };
	}

	h3 {
		margin: 0;
		font-size: 15px;
		color: ${ theme.colors.primary };
	}

	p {
		margin: 0 0 ${ theme.space.s2 };
		max-width: 46ch;
	}
`;

export default EmptyState;
