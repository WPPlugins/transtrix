import { useMemo, useState } from '@wordpress/element';
import styled from '@emotion/styled';
import theme from '../styles/theme';

/**
 * Columns: [{ key, label, render?, numeric?, width? }]. Rows are plain objects.
 * @param {Object}   root0
 * @param {Array}    root0.columns
 * @param {Array}    root0.rows
 * @param {Function} root0.rowKey
 * @param {string}   root0.caption
 * @param {*}        root0.empty
 * @param {Object}   root0.defaultSort
 */
const DataTable = ( {
	columns,
	rows,
	rowKey = ( row ) => row.id,
	caption,
	empty,
	defaultSort,
} ) => {
	// Sorting is a view concern: the server order is left alone, and a column
	// says how it compares itself with sortValue when its raw cell will not do.
	const [ sort, setSort ] = useState(
		defaultSort ?? { key: null, dir: 'desc' }
	);

	const sorted = useMemo( () => {
		const column = columns.find( ( item ) => item.key === sort.key );

		if ( ! column ) {
			return rows;
		}

		const value = column.sortValue ?? ( ( row ) => row[ column.key ] );
		const sign = 'asc' === sort.dir ? 1 : -1;

		return [ ...rows ].sort( ( a, b ) => {
			const left = value( a );
			const right = value( b );

			if ( left === right ) {
				return 0;
			}

			return ( left > right ? 1 : -1 ) * sign;
		} );
	}, [ rows, columns, sort ] );

	const toggle = ( key ) =>
		setSort( ( current ) => ( {
			key,
			dir: current.key === key && 'asc' === current.dir ? 'desc' : 'asc',
		} ) );

	return (
		<Wrap>
			<Table>
				{ caption && <caption>{ caption }</caption> }
				<thead>
					<tr>
						{ columns.map( ( column ) => (
							<th
								key={ column.key }
								scope="col"
								aria-sort={
									sort.key === column.key
										? ( 'asc' === sort.dir &&
												'ascending' ) ||
										  'descending'
										: undefined
								}
								style={
									column.width
										? { width: column.width }
										: undefined
								}
							>
								{ column.sortable ? (
									<SortButton
										type="button"
										onClick={ () => toggle( column.key ) }
										aria-label={ column.label }
									>
										{ column.label }
										<span aria-hidden="true">
											{ sort.key === column.key
												? ( 'asc' === sort.dir &&
														'▲' ) ||
												  '▼'
												: '⇅' }
										</span>
									</SortButton>
								) : (
									column.label
								) }
							</th>
						) ) }
					</tr>
				</thead>
				<tbody>
					{ sorted.length ? (
						sorted.map( ( row, index ) => (
							<tr key={ rowKey( row, index ) }>
								{ columns.map( ( column ) => (
									<td
										key={ column.key }
										className={
											column.numeric ? 'num' : undefined
										}
									>
										{ column.render
											? column.render( row )
											: row[ column.key ] }
									</td>
								) ) }
							</tr>
						) )
					) : (
						<tr>
							<td colSpan={ columns.length } className="is-empty">
								{ empty }
							</td>
						</tr>
					) }
				</tbody>
			</Table>
		</Wrap>
	);
};

/**
 * Title + monospace meta line, the table's standard first cell.
 * @param {Object} root0
 * @param {string} root0.title
 * @param {*}      root0.meta
 */
export const CellTitle = ( { title, meta } ) => (
	<>
		<span className="t-title">{ title }</span>
		{ meta && <span className="t-meta">{ meta }</span> }
	</>
);

const SortButton = styled.button`
	display: inline-flex;
	align-items: center;
	gap: 6px;
	border: 0;
	padding: 0;
	background: none;
	font: inherit;
	color: inherit;
	text-transform: inherit;
	letter-spacing: inherit;
	cursor: pointer;

	span {
		font-size: 9px;
		opacity: 0.65;
	}

	&:hover span {
		opacity: 1;
	}
`;

const Wrap = styled.div`
	overflow-x: auto;
	background: ${ theme.colors.card };
	border: 1px solid ${ theme.colors.border };
	border-radius: ${ theme.radiusLg };
`;

const Table = styled.table`
	width: 100%;
	border-collapse: collapse;
	font-size: 13.5px;

	caption {
		text-align: left;
		padding: ${ theme.space.s3 } ${ theme.space.s4 } 0;
		color: ${ theme.colors.mutedFg };
		font-size: 13px;
	}

	th,
	td {
		text-align: left;
		padding: 10px ${ theme.space.s4 };
		height: 40px;
		border-bottom: 1px solid ${ theme.colors.border };
		vertical-align: middle;
	}

	thead th {
		background: ${ theme.colors.muted };
		border-bottom: 1px solid ${ theme.colors.borderStrong };
		color: ${ theme.colors.mutedFg };
		font-size: 12px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		white-space: nowrap;
	}

	tbody tr:last-child td {
		border-bottom: 0;
	}

	tbody tr:hover {
		background: #fbfcfd;
	}

	td.num {
		font-family: ${ theme.font.mono };
		text-align: right;
		white-space: nowrap;
	}

	td.is-empty {
		text-align: center;
		color: ${ theme.colors.mutedFg };
		padding: ${ theme.space.s5 };
	}

	.t-title {
		font-weight: 500;
		color: ${ theme.colors.primary };
	}

	.t-meta {
		display: block;
		font-size: 12px;
		color: ${ theme.colors.mutedFg };
		font-family: ${ theme.font.mono };
	}
`;

export default DataTable;
