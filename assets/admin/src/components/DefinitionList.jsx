import styled from '@emotion/styled';
import theme from '../styles/theme';
import Icon from './Icon';

const DefinitionList = ( { items } ) => (
	<List>
		{ items.map( ( [ term, value, icon ] ) => (
			<Row key={ term }>
				<dt>
					{ icon && <Icon name={ icon } size={ 14 } /> }
					{ term }
				</dt>
				<dd>{ value }</dd>
			</Row>
		) ) }
	</List>
);

/*
 * The rows share one grid instance (via display: contents) so every dt sits
 * in the same column no matter how wide another row's dd is. Two independent
 * per-row grids — the previous shape — let each row size its label column on
 * its own content, which is what misaligned "This run" into a staircase.
 */
const List = styled.dl`
	display: grid;
	grid-template-columns: max-content minmax( 0, 1fr );
	gap: 0 ${ theme.space.s4 };
	margin: 0;

	@media ( max-width: ${ theme.breakpoints.small } ) {
		grid-template-columns: 1fr;
	}
`;

const Row = styled.div`
	display: contents;

	dt {
		grid-column: 1;
		color: ${ theme.colors.mutedFg };
		font-size: 13px;
		padding: ${ theme.space.s2 } 0;
		display: flex;
		align-items: center;
		gap: ${ theme.space.s2 };
	}

	dd {
		grid-column: 2;
		margin: 0;
		min-width: 0;
		font-size: 13px;
		color: ${ theme.colors.primary };
		padding: ${ theme.space.s2 } 0;
		/* Filesystem paths have no spaces to break on. */
		overflow-wrap: anywhere;
		word-break: break-word;
	}

	/* Machine values (ids, paths, versions) opt in to monospace. */
	dd code {
		font-family: ${ theme.font.mono };
		background: none;
		padding: 0;
	}

	& + & dt,
	& + & dd {
		border-top: 1px solid ${ theme.colors.border };
	}

	@media ( max-width: ${ theme.breakpoints.small } ) {
		dt,
		dd {
			grid-column: 1;
			padding: 0;
		}

		dt {
			padding-top: ${ theme.space.s2 };
		}

		dd {
			padding-bottom: ${ theme.space.s2 };
		}

		& + & dt {
			border-top: 1px solid ${ theme.colors.border };
		}

		& + & dd {
			border-top: none;
		}
	}
`;

export default DefinitionList;
