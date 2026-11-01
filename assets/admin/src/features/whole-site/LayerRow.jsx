import styled from '@emotion/styled';
import theme from '../../styles/theme';

/**
 * One archived layer: tick, title, what it covers, and what it costs.
 *
 * The size sits on the row rather than only in the total, because the decision
 * being made here is which layer to drop, and that decision needs the number
 * next to the thing it belongs to.
 * @param {Object} root0
 * @param {string} root0.title
 * @param {*}      root0.description
 * @param {string} root0.size
 */
const LayerRow = ( { title, description, size, ...input } ) => (
	<Row>
		<input type="checkbox" { ...input } />
		<span className="body">
			<h3>{ title }</h3>
			<p>{ description }</p>
		</span>
		{ !! size && <span className="size">{ size }</span> }
	</Row>
);

const Row = styled.label`
	display: flex;
	align-items: flex-start;
	gap: ${ theme.space.s3 };
	padding: ${ theme.space.s4 } 0;
	cursor: pointer;

	& + & {
		border-top: 1px solid ${ theme.colors.border };
	}

	> input {
		margin: 3px 0 0;
		width: 16px;
		height: 16px;
		flex: none;
		accent-color: ${ theme.colors.accent };
	}

	.body {
		flex: 1 1 auto;
		min-width: 0;
	}

	h3 {
		margin: 0;
		font-size: 14px;
		font-weight: 600;
		color: ${ theme.colors.primary };
	}

	p {
		margin: ${ theme.space.s1 } 0 0;
		font-size: 13px;
		color: ${ theme.colors.mutedFg };
	}

	.size {
		font-size: 12px;
		color: ${ theme.colors.mutedFg };
		white-space: nowrap;
		font-family: ${ theme.font.mono };
	}
`;

export default LayerRow;
