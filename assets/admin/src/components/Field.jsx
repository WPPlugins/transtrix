import styled from '@emotion/styled';
import theme from '../styles/theme';
import Icon from './Icon';

/**
 * Label + control + hint. Every form control on every screen uses this.
 * @param {Object} root0
 * @param {string} root0.label
 * @param {string} root0.htmlFor
 * @param {*}      root0.hint
 * @param {*}      root0.children
 */
const Field = ( { label, htmlFor, hint, children, ...rest } ) => (
	<Wrap { ...rest }>
		{ label && <label htmlFor={ htmlFor }>{ label }</label> }
		{ children }
		{ hint && <span className="hint">{ hint }</span> }
	</Wrap>
);

const Wrap = styled.div`
	display: flex;
	flex-direction: column;
	gap: 5px;

	> label {
		font-size: 12px;
		font-weight: 600;
		color: ${ theme.colors.mutedFg };
	}

	.hint {
		font-size: 12px;
		color: ${ theme.colors.mutedFg };
	}
`;

const control = `
	min-height: 36px;
	padding: 6px 10px;
	border: 1px solid ${ theme.colors.borderStrong };
	border-radius: ${ theme.radiusLg };
	background: ${ theme.colors.card };
	color: ${ theme.colors.fg };
	font: inherit;
	font-size: 13.5px;
	max-width: 100%;

	&:focus {
		border-color: ${ theme.colors.accent };
		box-shadow: 0 0 0 3px ${ theme.colors.accentWash };
		outline: none;
	}
`;

export const Input = styled.input`
	${ control }
`;

export const Select = styled.select`
	${ control }
`;

const SearchWrap = styled.div`
	position: relative;
	display: flex;
	align-items: center;

	svg {
		position: absolute;
		left: 10px;
		width: 15px;
		height: 15px;
		color: ${ theme.colors.mutedFg };
		pointer-events: none;
	}
`;

/**
 * Search input with a leading icon. Same control styling as Input/Select,
 * just with left padding cleared for the icon.
 * @param {Object} root0
 * @param {string} root0.placeholder
 */
export const SearchInput = ( { placeholder, ...rest } ) => (
	<SearchWrap>
		<Icon name="search" />
		<Input
			type="search"
			placeholder={ placeholder }
			style={ { paddingLeft: 32 } }
			{ ...rest }
		/>
	</SearchWrap>
);

export const FilterBar = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: ${ theme.space.s3 };
	align-items: flex-end;
	padding: ${ theme.space.s4 };
	margin-bottom: ${ theme.space.s3 };
	background: ${ theme.colors.card };
	border: 1px solid ${ theme.colors.border };
	border-radius: ${ theme.radiusLg };
`;

export default Field;
