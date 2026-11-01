import styled from '@emotion/styled';
import theme from '../styles/theme';

/**
 * Placeholder shape while data loads. Shimmer stops under reduced motion,
 * leaving a plain block rather than a moving one.
 *
 * @param {Object} props Styled props: width and height.
 */
const Skeleton = styled.span`
	display: block;
	width: ${ ( props ) => props.width || '100%' };
	height: ${ ( props ) => props.height || '14px' };
	border-radius: ${ theme.radiusSm };
	background: linear-gradient(
		90deg,
		${ theme.colors.muted } 25%,
		#f1f5f9 50%,
		${ theme.colors.muted } 75%
	);
	background-size: 200% 100%;
	animation: transtrix-shimmer 1200ms linear infinite;

	@keyframes transtrix-shimmer {
		to {
			background-position: -200% 0;
		}
	}
`;

/**
 * A table's shape before its rows arrive: same columns, same 40px rows, so
 * nothing jumps when the real data lands.
 * @param {Object} root0
 * @param {number} root0.columns
 * @param {number} root0.rows
 * @param {string} root0.caption
 */
export const TableSkeleton = ( { columns = 4, rows = 5, caption } ) => (
	<Wrap aria-busy="true" aria-live="polite">
		<span className="sr">{ caption }</span>
		<Head>
			{ Array.from( { length: columns } ).map( ( _, index ) => (
				<Skeleton
					key={ index }
					height="10px"
					width={ index === 0 ? '60%' : '40%' }
				/>
			) ) }
		</Head>
		{ Array.from( { length: rows } ).map( ( _, row ) => (
			<Row key={ row } style={ { '--transtrix-columns': columns } }>
				{ Array.from( { length: columns } ).map( ( __, column ) => (
					<Skeleton
						key={ column }
						width={
							0 === column
								? '70%'
								: `${ 35 + ( ( row + column ) % 3 ) * 15 }%`
						}
					/>
				) ) }
			</Row>
		) ) }
	</Wrap>
);

/**
 * Sections of label + control, in the shape the settings form will take.
 * @param {Object} root0
 * @param {number} root0.sections
 */
export const FormSkeleton = ( { sections = 3 } ) => (
	<div aria-busy="true" aria-live="polite">
		{ Array.from( { length: sections } ).map( ( _, index ) => (
			<FormSection key={ index }>
				<Skeleton width="120px" height="16px" />
				<Panel>
					<Skeleton width="180px" height="10px" />
					<Skeleton width="min( 460px, 100% )" height="36px" />
					<Skeleton width="min( 320px, 100% )" height="10px" />
				</Panel>
			</FormSection>
		) ) }
	</div>
);

/**
 * A module card's shape before the scan returns: same header, chips and
 * footer rows, so the grid does not jump when the real cards land.
 * @param {Object} root0
 * @param {number} root0.cards
 */
export const ModuleCardSkeleton = ( { cards = 2 } ) => (
	<div aria-busy="true" aria-live="polite" style={ { display: 'contents' } }>
		{ Array.from( { length: cards } ).map( ( _, index ) => (
			<CardShell key={ index }>
				<CardHead>
					<Skeleton width="40px" height="40px" />
					<div>
						<Skeleton width="150px" height="16px" />
						<Skeleton width="110px" height="10px" />
					</div>
				</CardHead>
				<Skeleton height="10px" />
				<Skeleton width="80%" height="10px" />
				<Chips>
					<Skeleton width="72px" height="26px" />
					<Skeleton width="104px" height="26px" />
					<Skeleton width="88px" height="26px" />
				</Chips>
				<CardFoot>
					<Skeleton width="130px" height="18px" />
					<Skeleton width="150px" height="36px" />
				</CardFoot>
			</CardShell>
		) ) }
	</div>
);

const CardShell = styled.div`
	display: flex;
	flex-direction: column;
	gap: ${ theme.space.s3 };
	padding: ${ theme.space.s5 };
	background: ${ theme.colors.card };
	border: 1px solid ${ theme.colors.border };
	border-radius: ${ theme.radiusLg };
`;

const CardHead = styled.div`
	display: flex;
	align-items: center;
	gap: ${ theme.space.s3 };
	margin-bottom: ${ theme.space.s2 };

	> div {
		display: flex;
		flex-direction: column;
		gap: ${ theme.space.s2 };
		flex: 1;
	}
`;

const Chips = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: ${ theme.space.s2 };
	margin-top: ${ theme.space.s2 };
`;

const CardFoot = styled.div`
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: ${ theme.space.s4 };
	margin-top: ${ theme.space.s3 };
	padding-top: ${ theme.space.s4 };
	border-top: 1px solid ${ theme.colors.border };
`;

/**
 * Generic panel shape: an optional row of stat tiles over a card of text
 * lines. Covers detail screens, dry-run previews and preflight reports —
 * anywhere content lands inside a bordered card.
 * @param {Object} root0
 * @param {number} root0.tiles
 * @param {number} root0.lines
 * @param {number} root0.panels
 */
export const PanelSkeleton = ( { tiles = 0, lines = 4, panels = 1 } ) => (
	<div aria-busy="true" aria-live="polite">
		{ !! tiles && (
			<Tiles style={ { '--transtrix-tiles': tiles } }>
				{ Array.from( { length: tiles } ).map( ( _, index ) => (
					<CardShell key={ index }>
						<Skeleton width="60%" height="10px" />
						<Skeleton width="45%" height="24px" />
					</CardShell>
				) ) }
			</Tiles>
		) }
		{ Array.from( { length: panels } ).map( ( _, panel ) => (
			<CardShell key={ panel } style={ { marginBottom: 16 } }>
				<Skeleton width="180px" height="16px" />
				{ Array.from( { length: lines } ).map( ( __, line ) => (
					<Skeleton
						key={ line }
						width={ `${ 90 - ( line % 3 ) * 20 }%` }
						height="10px"
					/>
				) ) }
			</CardShell>
		) ) }
	</div>
);

const Tiles = styled.div`
	display: grid;
	grid-template-columns: repeat(
		var( --transtrix-tiles, 3 ),
		minmax( 0, 1fr )
	);
	gap: ${ theme.space.s4 };
	margin-bottom: ${ theme.space.s5 };

	@media ( max-width: ${ theme.breakpoints.medium } ) {
		grid-template-columns: 1fr;
	}
`;

const FormSection = styled.section`
	margin-bottom: ${ theme.space.s6 };
	display: flex;
	flex-direction: column;
	gap: ${ theme.space.s4 };
`;

const Panel = styled.div`
	display: flex;
	flex-direction: column;
	gap: ${ theme.space.s3 };
	padding: ${ theme.space.s5 };
	background: ${ theme.colors.card };
	border: 1px solid ${ theme.colors.border };
	border-radius: ${ theme.radiusLg };
`;

const Wrap = styled.div`
	background: ${ theme.colors.card };
	border: 1px solid ${ theme.colors.border };
	border-radius: ${ theme.radiusLg };
	overflow: hidden;

	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect( 0 0 0 0 );
		white-space: nowrap;
	}
`;

const Row = styled.div`
	display: grid;
	grid-template-columns: repeat(
		var( --transtrix-columns, 4 ),
		minmax( 0, 1fr )
	);
	gap: ${ theme.space.s4 };
	align-items: center;
	height: 40px;
	padding: 0 ${ theme.space.s4 };
	border-bottom: 1px solid ${ theme.colors.border };

	&:last-child {
		border-bottom: 0;
	}
`;

const Head = styled( Row )`
	background: #f1f5f9;
`;

export default Skeleton;
