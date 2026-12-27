import DataTable, { CellTitle } from '../../components/DataTable';
import StatTile, { StatGrid } from '../../components/StatTile';
import StatusPill from '../../components/StatusPill';
import ReasonList from '../../components/ReasonList';
import Section from '../../components/Section';
import { __, sprintf } from '@wordpress/i18n';

/**
 * Deliberately not a green tick: what happened, including what did not work.
 * @param {Object} root0
 * @param {Object} root0.counts
 * @param {Array}  root0.failures
 * @param {Array}  root0.warnings
 */
const ReportSummary = ( { counts = {}, failures = [], warnings = [] } ) => (
	<>
		<StatGrid>
			<StatTile
				tone="ok"
				label={ __( 'Created', 'transtrix' ) }
				value={ counts.created ?? 0 }
			/>
			<StatTile
				tone="update"
				label={ __( 'Updated', 'transtrix' ) }
				value={ counts.updated ?? 0 }
			/>
			<StatTile
				tone="skip"
				label={ __( 'Skipped', 'transtrix' ) }
				value={ counts.skipped ?? 0 }
			/>
			<StatTile
				tone={ counts.failed ? 'danger' : 'ok' }
				label={ __( 'Failed', 'transtrix' ) }
				value={ counts.failed ?? failures.length }
				hint={
					failures.length
						? __( 'Listed below by name', 'transtrix' )
						: __( 'Nothing failed', 'transtrix' )
				}
			/>
		</StatGrid>

		{ !! failures.length && (
			<Section
				title={ __( 'What failed', 'transtrix' ) }
				sub={ __( 'Each row says what failed and why.', 'transtrix' ) }
				style={ { marginTop: 24, marginBottom: 0 } }
			>
				<DataTable
					rows={ failures }
					rowKey={ ( row, index ) => `${ row.item }-${ index }` }
					columns={ [
						{
							key: 'item',
							label: __( 'Item', 'transtrix' ),
							render: ( row ) => (
								<CellTitle
									title={ row.item }
									meta={ row.type }
								/>
							),
						},
						{
							key: 'reason',
							label: __( 'Why', 'transtrix' ),
							render: ( row ) => (
								<>
									<StatusPill tone="danger">
										{ __( 'Failed', 'transtrix' ) }
									</StatusPill>
									<span className="t-meta">
										{ row.reason }
									</span>
								</>
							),
						},
						{
							key: 'effect',
							label: __( 'Effect on the site', 'transtrix' ),
						},
					] }
				/>
			</Section>
		) }

		{ !! warnings.length && (
			<ReasonList
				title={ sprintf(
					// translators: %d: number of warnings.
					__( 'Warnings (%d)', 'transtrix' ),
					warnings.length
				) }
				items={ warnings }
			/>
		) }
	</>
);

export default ReportSummary;
