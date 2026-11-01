import { __, sprintf } from '@wordpress/i18n';

/*
 * Each flow's server report, turned into what JobModal shows:
 * { steps: [ { key, label, tag, status } ], pct, current, scanning? }.
 * status is 'done' | 'run' | 'wait'. The last step is the one that closes
 * the package (export) or finishes the site (import).
 */

/**
 * A module export, from the job record the exporter updates as it runs.
 *
 * @param {Object}   live     Running (or finished) job record.
 * @param {Array}    rows     The user's picks, until the server has a plan.
 * @param {Function} labelFor Post type slug to its label.
 * @return {Object} Progress for JobModal.
 */
export const moduleExportProgress = ( live, rows, labelFor ) => {
	const phase = live?.phase || '';
	const plan = live?.plan || {};
	const progress = live?.progress || {};
	const complete = 'complete' === live?.status;
	// The server's plan includes linked items the exporter pulls in.
	const types = Object.keys( plan ).length
		? Object.keys( plan ).map( ( key ) => ( {
				key,
				label: labelFor( key ),
				count: plan[ key ],
		  } ) )
		: rows;
	const writing = 'write' === phase;
	const afterPosts = complete || 'settings' === phase || writing;
	const current = types.find(
		( row ) => ( progress[ row.key ] || 0 ) < row.count
	);
	const total = live?.total || types.reduce( ( s, r ) => s + r.count, 0 );

	const steps = [
		...types.map( ( row ) => {
			const n = complete ? row.count : progress[ row.key ] || 0;

			return {
				key: row.key,
				label: row.label,
				tag: `${ n }/${ row.count }`,
				status:
					( ( afterPosts || n >= row.count ) && 'done' ) ||
					( phase && current?.key === row.key && 'run' ) ||
					'wait',
			};
		} ),
		{
			key: '_media',
			label: __( 'Images and files', 'transtrix' ),
			tag: String( live?.media || 0 ),
			status: ( afterPosts && 'done' ) || ( phase && 'run' ) || 'wait',
		},
		{
			key: '_zip',
			label: __( 'Packing into the .zip', 'transtrix' ),
			tag: '',
			status: ( complete && 'done' ) || ( writing && 'run' ) || 'wait',
		},
	];

	const pct = total
		? Math.min(
				writing ? 99 : 95,
				Math.round( ( ( live?.done || 0 ) / total ) * 95 )
		  )
		: 0;

	return {
		steps,
		pct,
		current: steps.find( ( row ) => 'run' === row.status ),
	};
};

/**
 * The packing list for a whole-site build, from the step loop's report: the
 * database by tables, then each file layer by files written.
 *
 * @param {Array}  sections Picked sections, in build order.
 * @param {Object} step     Latest step response.
 * @return {Object} { steps, pct, current } for JobModal.
 */
export const siteExportProgress = ( sections, step ) => {
	const phase = step?.phase || '';
	const detail = step?.detail || {};
	const files = detail.files || {};
	const totals = detail.totals || {};
	const complete = 'complete' === phase || !! step?.complete;
	const layers = sections.filter( ( s ) => 'database' !== s.id );
	// The layer being written is the last one with files in; every layer
	// before it is finished.
	const writingAt = layers.reduce(
		( at, layer, i ) => ( files[ layer.id ] ? i : at ),
		'files' === phase ? 0 : -1
	);

	const steps = sections.map( ( section ) => {
		if ( 'database' === section.id ) {
			const tables = detail.tables || {};

			return {
				key: section.id,
				label: section.label,
				tag: tables.total ? `${ tables.done }/${ tables.total }` : '',
				status:
					( ( complete || 'files' === phase ) && 'done' ) ||
					( 'database' === phase && 'run' ) ||
					'wait',
			};
		}

		const i = layers.indexOf( section );

		return {
			key: section.id,
			label: section.label,
			tag: totals[ section.id ]
				? sprintf(
						// translators: 1: files packed, 2: files in this part.
						__( '%1$d/%2$d files', 'transtrix' ),
						complete
							? totals[ section.id ]
							: files[ section.id ] || 0,
						totals[ section.id ]
				  )
				: sprintf(
						// translators: %d: number of files in the package.
						__( '%d files', 'transtrix' ),
						files[ section.id ] || 0
				  ),
			status:
				( ( complete || ( writingAt >= 0 && i < writingAt ) ) &&
					'done' ) ||
				( i === writingAt && 'run' ) ||
				'wait',
		};
	} );

	steps.push( {
		key: '_zip',
		label: __( 'Packing into the .zip', 'transtrix' ),
		tag: '',
		status: complete ? 'done' : 'wait',
	} );

	// Before the first step returns, the server is still listing files.
	const scanning = ! step;

	steps.unshift( {
		key: '_scan',
		label: __( 'Finding files', 'transtrix' ),
		tag: '',
		status: scanning ? 'run' : 'done',
	} );

	const total = step?.total || 0;

	return {
		scanning,
		steps,
		pct: total
			? Math.min(
					99,
					Math.round( ( ( step?.done || 0 ) / total ) * 100 )
			  )
			: 0,
		current: steps.find( ( row ) => 'run' === row.status ),
	};
};

/*
 * The import engine's passes, in the order it runs them. The server records
 * the current one on the job as `phase`; every step before it is finished.
 */
const IMPORT_PASSES = [
	[ 'create', __( 'Adding content and images', 'transtrix' ) ],
	[ 'remap', __( 'Reconnecting links between them', 'transtrix' ) ],
	[ 'link', __( 'Rebuilding menus and categories', 'transtrix' ) ],
	[ 'restore-point', __( 'Saving a way to undo this import', 'transtrix' ) ],
];

/**
 * A selective import, from the pass the running job reports.
 *
 * @param {string}  phase    Pass slug, '' before the server reports one.
 * @param {boolean} complete Whether the import has finished.
 * @return {Object} Progress for JobModal.
 */
export const importProgress = ( phase, complete ) => {
	const at = complete
		? IMPORT_PASSES.length
		: Math.max(
				0,
				IMPORT_PASSES.findIndex( ( [ key ] ) => key === phase )
		  );
	const steps = IMPORT_PASSES.map( ( [ key, label ], i ) => ( {
		key,
		label,
		tag: '',
		status: ( i < at && 'done' ) || ( i === at && 'run' ) || 'wait',
	} ) );

	return {
		steps,
		pct: Math.round( ( at / IMPORT_PASSES.length ) * 100 ),
		current: steps.find( ( row ) => 'run' === row.status ),
	};
};

/**
 * A whole-site restore, from the step loop's report.
 *
 * @param {Object}  step        Latest step response.
 * @param {boolean} hasDatabase Whether the database is being restored.
 * @return {Object} Progress for JobModal.
 */
export const restoreProgress = ( step, hasDatabase ) => {
	const phase = step?.phase || '';
	const complete = 'complete' === phase || !! step?.complete;
	const order = [
		...( hasDatabase
			? [ [ 'database', __( 'Loading the database', 'transtrix' ) ] ]
			: [] ),
		[ 'files', __( 'Unpacking files', 'transtrix' ) ],
		[ 'swap', __( 'Putting your site in place', 'transtrix' ) ],
	];
	const at = complete
		? order.length
		: Math.max(
				0,
				order.findIndex( ( [ key ] ) => key === phase )
		  );
	// Each phase counts its own work: the database is a few hundred parts
	// that take most of the time, files are tens of thousands of quick ones.
	const detail = step?.detail || {};
	const counts = {
		database: [ detail.db_done, detail.db_total ],
		files: [ detail.files_done, detail.files_total ],
	};
	const share = ( [ done, total ] = [] ) =>
		total ? Math.min( 1, ( done || 0 ) / total ) : 0;
	const steps = order.map( ( [ key, label ], i ) => ( {
		key,
		label,
		tag:
			i === at && counts[ key ]?.[ 1 ]
				? `${ counts[ key ][ 0 ] || 0 }/${ counts[ key ][ 1 ] }`
				: '',
		status: ( i < at && 'done' ) || ( i === at && 'run' ) || 'wait',
	} ) );
	// Database gets half the bar when it is restored; the swap gets the end.
	const dbSpan = hasDatabase ? 50 : 0;
	let pct = 0;

	if ( complete ) {
		pct = 100;
	} else if ( 'swap' === phase ) {
		pct = 95;
	} else if ( 'files' === phase ) {
		pct = dbSpan + share( counts.files ) * ( 95 - dbSpan );
	} else if ( 'database' === phase ) {
		pct = share( counts.database ) * dbSpan;
	}

	return {
		steps,
		pct: Math.min( complete ? 100 : 99, Math.round( pct ) ),
		current: steps.find( ( row ) => 'run' === row.status ),
		lead:
			'swap' === phase
				? __(
						'Writing the site into place. This part cannot be stopped.',
						'transtrix'
				  )
				: '',
	};
};
