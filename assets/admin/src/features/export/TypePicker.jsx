import { useState } from '@wordpress/element';
import styled from '@emotion/styled';
import theme from '../../styles/theme';
import Button from '../../components/Button';
import Icon from '../../components/Icon';
import { SearchInput, Select } from '../../components/Field';
import StatusPill from '../../components/StatusPill';
import DataTable from '../../components/DataTable';
import { TableSkeleton } from '../../components/Skeleton';
import { useObjects } from '../../hooks/useObjects';
import { __, sprintf } from '@wordpress/i18n';
import { POST_STATUSES, postStatusLabel } from '../../helpers';

const PER_PAGE = 10;

/**
 * One post type inside a module: take it whole, or open it and pick items.
 *
 * The row stays the unit of choice — a type is either in the export or not —
 * and the picker only narrows a type that is already in. That keeps "nothing
 * selected exports everything" true no matter how deep the user goes.
 * @param {Object}   root0
 * @param {string}   root0.moduleId
 * @param {string}   root0.type
 * @param {number}   root0.count
 * @param {boolean}  root0.included
 * @param {Array}    root0.picks
 * @param {Function} root0.onToggle
 * @param {Function} root0.onPicks
 * @param {string}   root0.label
 * @param {boolean}  root0.pickable False for types that cannot be narrowed item by item.
 */
const TypePicker = ( {
	moduleId,
	type,
	label,
	count,
	included,
	picks = [],
	onToggle,
	onPicks,
	pickable = true,
} ) => {
	const [ open, setOpen ] = useState( false );
	const [ search, setSearch ] = useState( '' );
	const [ page, setPage ] = useState( 1 );
	const [ status, setStatus ] = useState( '' );

	const query = {
		module_id: moduleId,
		post_type: type,
		search,
		status,
		page,
		per_page: PER_PAGE,
	};
	const { data, isFetching, isPending } = useObjects( query, open );
	const rows = data?.rows || [];
	const total = data?.total || 0;
	const pages = Math.max( 1, Math.ceil( total / PER_PAGE ) );
	const pageIds = rows.map( ( row ) => row.id );
	const allOnPage =
		!! pageIds.length && pageIds.every( ( id ) => picks.includes( id ) );

	const togglePick = ( id ) =>
		onPicks(
			picks.includes( id )
				? picks.filter( ( value ) => value !== id )
				: [ ...picks, id ]
		);

	const togglePage = () =>
		onPicks(
			allOnPage
				? picks.filter( ( id ) => ! pageIds.includes( id ) )
				: [ ...new Set( [ ...picks, ...pageIds ] ) ]
		);

	const openPicker = () => {
		setOpen( ( current ) => ! current );

		// Opening the list is itself a statement that this type is wanted.
		if ( ! open && ! included ) {
			onToggle();
		}
	};

	return (
		<Wrap data-open={ open ? 'yes' : 'no' }>
			<Head>
				{ /* The label's text is the { label } span below; the rule cannot see through it. */ }
				{ /* eslint-disable-next-line jsx-a11y/label-has-associated-control */ }
				<label>
					<input
						type="checkbox"
						checked={ included }
						onChange={ onToggle }
					/>
					<span>
						<span className="ot" title={ type }>
							{ label }
						</span>
						<span className="od">
							{ picks.length
								? sprintf(
										// translators: 1: number chosen, 2: number available.
										__(
											'%1$d of %2$d chosen',
											'transtrix'
										),
										picks.length,
										count
								  )
								: sprintf(
										// translators: %d: number of items on this site.
										__(
											'%d on this site · all included',
											'transtrix'
										),
										count
								  ) }
						</span>
					</span>
				</label>
				{ pickable && (
					<Button
						size="sm"
						onClick={ openPicker }
						aria-expanded={ open }
					>
						{ open
							? __( 'Done choosing', 'transtrix' )
							: __( 'Choose items', 'transtrix' ) }
						<Icon
							name={ open ? 'chevron-up' : 'chevron-down' }
							size={ 14 }
						/>
					</Button>
				) }
			</Head>

			{ open && (
				<Panel>
					<Tools>
						<SearchInput
							value={ search }
							placeholder={ __(
								'Search by title…',
								'transtrix'
							) }
							onChange={ ( event ) => {
								setSearch( event.target.value );
								setPage( 1 );
							} }
						/>
						<Select
							value={ status }
							aria-label={ __( 'Filter by status', 'transtrix' ) }
							onChange={ ( event ) => {
								setStatus( event.target.value );
								setPage( 1 );
							} }
						>
							<option value="">
								{ __( 'Any status', 'transtrix' ) }
							</option>
							{ POST_STATUSES.map( ( option ) => (
								<option
									key={ option.value }
									value={ option.value }
								>
									{ option.label }
								</option>
							) ) }
						</Select>
						{ !! picks.length && (
							<Button onClick={ () => onPicks( [] ) }>
								{ sprintf(
									// translators: %d: number of chosen items.
									__( 'Clear %d', 'transtrix' ),
									picks.length
								) }
							</Button>
						) }
					</Tools>

					{ isPending || isFetching ? (
						<TableSkeleton
							columns={ 5 }
							rows={ rows.length || PER_PAGE }
							caption={ __( 'Loading items…', 'transtrix' ) }
						/>
					) : (
						<Rows>
							<DataTable
								rows={ rows }
								empty={ __(
									'Nothing matches that search.',
									'transtrix'
								) }
								columns={ [
									{
										key: 'pick',
										width: '44px',
										label: (
											<CheckCell
												as="label"
												title={ __(
													'Select everything on this page',
													'transtrix'
												) }
											>
												<input
													type="checkbox"
													checked={ allOnPage }
													disabled={
														! pageIds.length
													}
													onChange={ togglePage }
												/>
												<span className="sr">
													{ __(
														'Select everything on this page',
														'transtrix'
													) }
												</span>
											</CheckCell>
										),
										render: ( row ) => (
											<CheckCell>
												<input
													type="checkbox"
													checked={ picks.includes(
														row.id
													) }
													onChange={ () =>
														togglePick( row.id )
													}
												/>
												<span className="sr">
													{ sprintf(
														// translators: %s: item title.
														__(
															'Include %s',
															'transtrix'
														),
														row.title
													) }
												</span>
											</CheckCell>
										),
									},
									{
										key: 'title',
										label: __( 'Title', 'transtrix' ),
										render: ( row ) => (
											<span className="rt">
												{ row.title }
											</span>
										),
									},
									{
										key: 'id',
										width: '92px',
										label: __( 'ID', 'transtrix' ),
										render: ( row ) => (
											<a
												className="rid"
												href={ row.edit_url }
												target="_blank"
												rel="noreferrer"
												title={ sprintf(
													// translators: %s: item id, e.g. #42.
													__(
														'Open %s in a new tab',
														'transtrix'
													),
													`#${ row.id }`
												) }
											>
												#{ row.id }
											</a>
										),
									},
									{
										key: 'status',
										width: '124px',
										label: __( 'Status', 'transtrix' ),
										render: ( row ) => (
											<StatusPill
												tone={
													'publish' === row.status
														? 'ok'
														: 'skip'
												}
											>
												{ postStatusLabel(
													row.status
												) }
											</StatusPill>
										),
									},
									{
										key: 'date',
										width: '116px',
										label: __( 'Date', 'transtrix' ),
										render: ( row ) => (
											<span className="rd">
												{ row.date.slice( 0, 10 ) }
											</span>
										),
									},
								] }
							/>
						</Rows>
					) }

					<Pager>
						<span>
							{ sprintf(
								// translators: 1: current page, 2: total pages, 3: total items.
								__(
									'Page %1$d of %2$d · %3$d items',
									'transtrix'
								),
								page,
								pages,
								total
							) }
						</span>
						<span className="btns">
							<Button
								size="sm"
								disabled={ page <= 1 }
								onClick={ () => setPage( page - 1 ) }
							>
								<Icon name="arrow-left" size={ 14 } />
								{ __( 'Previous', 'transtrix' ) }
							</Button>
							<Button
								size="sm"
								disabled={ page >= pages }
								onClick={ () => setPage( page + 1 ) }
							>
								{ __( 'Next', 'transtrix' ) }
								<Icon name="arrow-right" size={ 14 } />
							</Button>
						</span>
					</Pager>
				</Panel>
			) }
		</Wrap>
	);
};

const Wrap = styled.div`
	border-bottom: 1px solid ${ theme.colors.border };

	&:last-child {
		border-bottom: 0;
	}

	&[data-open='yes'] {
		background: #fbfcfd;
	}
`;

const Head = styled.div`
	display: flex;
	align-items: center;
	gap: ${ theme.space.s3 };
	padding: ${ theme.space.s3 } ${ theme.space.s4 };
	min-height: 44px;

	label {
		display: flex;
		align-items: flex-start;
		gap: ${ theme.space.s3 };
		flex: 1;
		cursor: pointer;
	}

	input {
		margin-top: 2px;
		width: 16px;
		height: 16px;
		accent-color: ${ theme.colors.accent };
	}

	.ot {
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

const Panel = styled.div`
	padding: 0 ${ theme.space.s4 } ${ theme.space.s4 } 44px;
`;

const Tools = styled.div`
	display: flex;
	gap: ${ theme.space.s2 };
	align-items: stretch;
	margin-bottom: ${ theme.space.s3 };

	input {
		max-width: 320px;
	}
`;

const CheckCell = styled.label`
	display: flex;
	align-items: center;
	cursor: pointer;

	input {
		width: 16px;
		height: 16px;
		accent-color: ${ theme.colors.accent };
	}

	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect( 0 0 0 0 );
		white-space: nowrap;
	}
`;

// The picker's table is denser than the page tables: a chooser, not a report.
const Rows = styled.div`
	table {
		table-layout: fixed;
	}

	th,
	td {
		padding: 6px ${ theme.space.s3 };
		height: 36px;
	}

	.rt {
		display: block;
		color: ${ theme.colors.primary };
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.rid,
	.rd {
		font-family: ${ theme.font.mono };
		font-size: 12px;
		color: ${ theme.colors.mutedFg };
	}

	.rid {
		text-decoration: none;
	}

	.rid:hover,
	.rid:focus-visible {
		color: ${ theme.colors.accent };
		text-decoration: underline;
	}
`;

const Pager = styled.div`
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: ${ theme.space.s3 };
	margin-top: ${ theme.space.s3 };
	font-size: 12.5px;
	color: ${ theme.colors.mutedFg };

	.btns {
		display: flex;
		gap: ${ theme.space.s2 };
	}
`;

export default TypePicker;
