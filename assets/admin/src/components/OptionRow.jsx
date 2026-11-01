import styled from '@emotion/styled';
import theme from '../styles/theme';

/**
 * A checkbox row with a title and a reason. Used wherever a run has options.
 * @param {Object}  root0
 * @param {string}  root0.title
 * @param {*}       root0.description
 * @param {boolean} root0.locked
 */
const OptionRow = ( { title, description, locked = false, ...input } ) => (
	<Row
		data-locked={ locked ? 'yes' : 'no' }
		data-picked={ input.type === 'radio' && input.checked ? 'yes' : 'no' }
	>
		<input type="checkbox" disabled={ locked } { ...input } />
		<span>
			<span className="ot">{ title }</span>
			{ description && <span className="od">{ description }</span> }
		</span>
	</Row>
);

export const OptionList = styled.div`
	display: flex;
	flex-direction: column;
	border: 1px solid ${ theme.colors.border };
	border-radius: ${ theme.radiusLg };
	background: ${ theme.colors.card };
	overflow: hidden;
`;

const Row = styled.label`
	display: flex;
	gap: ${ theme.space.s3 };
	align-items: flex-start;
	padding: ${ theme.space.s3 } ${ theme.space.s4 };
	min-height: 44px;
	border-bottom: 1px solid ${ theme.colors.border };
	cursor: pointer;
	transition: background ${ theme.ease };

	&:last-child {
		border-bottom: 0;
	}

	&:hover {
		background: #fbfcfd;
	}

	/* The chosen radio row reads as selected, not just its dot. */
	&[data-picked='yes'] {
		background: ${ theme.colors.accentWash };
		box-shadow: inset 3px 0 0 ${ theme.colors.accent };
	}

	&[data-locked='yes'] {
		cursor: not-allowed;
		background: #fcfdfe;
	}

	&[data-locked='yes'] .ot {
		color: ${ theme.colors.mutedFg };
	}

	input {
		flex: none;
		margin: 2px 0 0;
		width: 17px;
		height: 17px;
		accent-color: ${ theme.colors.accent };
	}

	.ot {
		display: flex;
		align-items: center;
		gap: ${ theme.space.s2 };
		font-weight: 500;
		color: ${ theme.colors.primary };
	}

	.od {
		display: block;
		margin-top: 2px;
		font-size: 12.5px;
		color: ${ theme.colors.mutedFg };
	}
`;

export default OptionRow;
