import { useEffect, useRef, useState } from '@wordpress/element';
import styled from '@emotion/styled';
import theme from '../../styles/theme';
import Button, { ButtonRow } from '../../components/Button';
import Icon from '../../components/Icon';
import { CloseX } from '../../components/Modal';
import Notice from '../../components/Notice';
import Logo from '../../components/Logo';
import SourceLogo from '../../components/SourceLogo';
import useLeaveGuard from '../../hooks/useLeaveGuard';
import { __, sprintf } from '@wordpress/i18n';

const reduced = '@media ( prefers-reduced-motion: reduce )';
const RING = 2 * Math.PI * 42;

/**
 * The one modal every import and export runs in: get ready → working → done
 * (or failed). Each flow supplies its words and a progress object built from
 * what its server reports (see helpers/jobProgress.js); the modal owns how it
 * looks and behaves, so every flow looks and behaves the same.
 *
 * @param {Object}   props
 * @param {string}   props.state           'confirm' | 'running' | 'done' | 'error'.
 * @param {string}   props.direction       'export' (site → zip) or 'import' (zip → site).
 * @param {string}   props.logo            Source id for SourceLogo; omit for the animated Transtrix logo.
 * @param {string}   props.sceneLabel      Name on the site card.
 * @param {string}   props.target          The other site, when sending to one: the scene shows a
 *                                         second site where it otherwise shows the .zip.
 * @param {Object}   props.text            Copy: confirmTitle, confirmLead, confirmLabel,
 *                                         runTitle, runLead, doneTitle, doneLead,
 *                                         failTitle, failLead.
 * @param {string}   props.tone            Confirm button variant: 'primary' | 'danger'.
 * @param {Array}    props.rows            Confirm checklist: [ { key, label, tag, warn } ].
 * @param {*}        props.confirmNote     Shown under the checklist.
 * @param {*}        props.before          Shown above the checklist on the confirm step.
 * @param {*}        props.body            Replaces the checklist on the confirm step
 *                                         (e.g. choices and a live preview).
 * @param {boolean}  props.confirmDisabled Confirm button unavailable.
 * @param {string}   props.cancelLabel     Confirm-step back button; default "Cancel".
 * @param {boolean}  props.locked          Work in flight on the confirm step (an upload): no way to close.
 * @param {boolean}  props.settled         Skip the open animation (modal swapped in
 *                                         for one already on screen).
 * @param {Object}   props.progress        { steps, pct, current, scanning }.
 * @param {*}        props.result          Shown on the done step, under the lead.
 * @param {*}        props.actions         Done-step buttons.
 * @param {*}        props.footer          Done-step small print (e.g. an undo link).
 * @param {Object}   props.error           Error, on the failed step.
 * @param {string}   props.retryLabel      Failed-step retry button; default "Try again".
 * @param {*}        props.failExtra       Failed-step button between Close and retry.
 * @param {Function} props.onConfirm
 * @param {Function} props.onClose
 * @param {Function} props.onRetry
 */
const JobModal = ( {
	state,
	direction = 'export',
	logo,
	sceneLabel,
	target,
	text,
	tone = 'primary',
	rows = [],
	confirmNote,
	before,
	body,
	confirmDisabled = false,
	cancelLabel,
	locked = false,
	settled = false,
	progress = { steps: [], pct: 0 },
	result,
	actions,
	footer,
	error,
	retryLabel,
	failExtra,
	onConfirm,
	onClose,
	onRetry,
} ) => {
	const steps = progress.steps || [];
	const reveal = useReveal( state, steps.length );
	// Keys already ticked while running, so a fast finish never un-ticks them.
	const ticked = useRef( new Set() );
	const confirm = 'confirm' === state;
	// A finished job stays on the working step until every row has ticked, so
	// a job faster than its progress reports still shows each step complete.
	const revealing = 'done' === state && reveal >= 0 && reveal !== Infinity;
	const running = 'running' === state || revealing;
	const done = 'done' === state && ! revealing;
	const failed = 'error' === state;
	const elapsed = useElapsed( 'running' === state );
	const dialog = useRef( null );

	// Closing mid-upload would throw away what was sent, so it is held open
	// exactly as a running job is.
	const closable = ! running && ! locked;

	useLeaveGuard( 'running' === state || locked );

	if ( confirm ) {
		ticked.current = new Set();
	}

	if ( 'running' === state ) {
		steps.forEach( ( row ) => {
			if ( 'done' === row.status ) {
				ticked.current.add( row.key );
			}
		} );
	}

	useEffect( () => {
		const target =
			dialog.current?.querySelector( '[data-primary]' ) ?? dialog.current;

		target?.focus();
	}, [ state, done ] );

	useEffect( () => {
		const onKey = ( event ) => {
			if ( 'Escape' === event.key && closable ) {
				onClose();
			}
		};

		document.addEventListener( 'keydown', onKey );

		return () => document.removeEventListener( 'keydown', onKey );
	}, [ closable, onClose ] );

	const shown = revealing
		? steps.map( ( row, i ) => {
				const isTicked = ticked.current.has( row.key ) || i < reveal;

				return {
					...row,
					status:
						( isTicked && 'done' ) ||
						( i === reveal && 'run' ) ||
						'wait',
				};
		  } )
		: steps;
	const pct = revealing
		? Math.max(
				progress.pct || 0,
				Math.min( 100, Math.round( ( reveal / steps.length ) * 100 ) )
		  )
		: progress.pct || 0;
	const current = revealing
		? shown.find( ( row ) => 'run' === row.status )
		: progress.current;
	const sealing =
		'run' === shown[ shown.length - 1 ]?.status && ! progress.scanning;
	const at = ( confirm && 0 ) || ( running && 1 ) || 2;

	return (
		<Backdrop onMouseDown={ closable ? onClose : undefined }>
			<Dialog
				ref={ dialog }
				tabIndex={ -1 }
				role="dialog"
				aria-modal="true"
				aria-labelledby="transtrix-job-title"
				aria-busy={ running }
				data-settled={ settled ? 'yes' : undefined }
				onMouseDown={ ( event ) => event.stopPropagation() }
			>
				{ done && <Confetti /> }
				{ closable && <CloseX onClick={ onClose } /> }
				<Dashes aria-hidden="true">
					{ [ 0, 1, 2 ].map( ( i ) => (
						<i
							key={ i }
							className={
								( ( i < at || done ) && 'done' ) ||
								( i === at && 'cur' ) ||
								''
							}
						/>
					) ) }
				</Dashes>

				{ confirm && (
					<>
						<Center>
							{ logo ? (
								<SourceLogo moduleId={ logo } />
							) : (
								<LogoWrap>
									<Logo size={ 96 } tile="none" animate />
								</LogoWrap>
							) }
							<Title id="transtrix-job-title">
								{ text.confirmTitle }
							</Title>
							<Lead>{ text.confirmLead }</Lead>
						</Center>
						{ before }
						{ body }
						<List hidden={ !! body }>
							{ rows.map( ( row ) => (
								<li key={ row.key }>
									<span className="n">{ row.label }</span>
									{ '' !== ( row.tag ?? '' ) && (
										<Tag>{ row.tag }</Tag>
									) }
									<Dot
										className={ row.warn ? 'warn' : 'ok' }
										aria-hidden="true"
									>
										{ row.warn ? '!' : '✓' }
									</Dot>
								</li>
							) ) }
						</List>
						{ confirmNote && (
							<Note tone={ 'danger' === tone ? 'danger' : '' }>
								{ confirmNote }
							</Note>
						) }
						<ButtonRow
							style={ {
								justifyContent: 'center',
								marginTop: theme.space.s5,
							} }
						>
							<Button onClick={ onClose } disabled={ locked }>
								{ cancelLabel || __( 'Cancel', 'transtrix' ) }
							</Button>
							<Button
								data-primary
								variant={ tone }
								onClick={ onConfirm }
								disabled={ confirmDisabled }
							>
								{ text.confirmLabel }
								<Icon name="arrow-right" />
							</Button>
						</ButtonRow>
					</>
				) }

				{ running && (
					<>
						<Title id="transtrix-job-title">
							{ text.runTitle }
						</Title>
						<Lead style={ { marginBottom: theme.space.s3 } }>
							{ progress.lead || text.runLead }
						</Lead>
						<Clocks>
							<span className="live">
								<i aria-hidden="true" />
								<Icon name="clock" size={ 14 } />
								<b>{ clock( elapsed ) }</b>
								{ __( 'elapsed', 'transtrix' ) }
							</span>
							{ pct > 5 && pct < 100 && (
								<span>
									{ sprintf(
										/* translators: %s: remaining time, m:ss. */
										__( 'about %s left', 'transtrix' ),
										clock(
											Math.round(
												( elapsed / pct ) *
													( 100 - pct )
											)
										)
									) }
								</span>
							) }
						</Clocks>
						<Stage>
							<Scene
								aria-hidden="true"
								className={ 'import' === direction ? 'in' : '' }
							>
								<Site className="site">
									<i />
									<i className="big" />
									<i />
									<i />
									<small>{ sceneLabel }</small>
									{ progress.scanning && <Beam /> }
								</Site>
								{ ! sealing &&
									! progress.scanning &&
									[ 0, 1, 2 ].map( ( i ) => (
										<Fly key={ i } style={ { '--i': i } }>
											{ current?.label ||
												__( 'Item', 'transtrix' ) }
										</Fly>
									) ) }
								{ target && (
									<Target
										className={ `zip ${
											sealing ? 'closed' : ''
										}` }
									>
										<span
											className="fill"
											style={ { height: `${ pct }%` } }
										/>
										<i />
										<i className="big" />
										<i />
										<i />
										<small>{ target }</small>
									</Target>
								) }
								<Zip
									hidden={ !! target }
									className={ `zip ${
										sealing ? 'closed' : ''
									}` }
								>
									<span
										className="fill"
										style={ {
											height: `${
												'import' === direction
													? 100 - pct
													: pct
											}%`,
										} }
									/>
									<svg viewBox="0 0 48 56">
										<path
											className="body"
											d="M6 2h26l12 12v38a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"
										/>
										<path
											className="fold"
											d="M32 2v12h12"
										/>
										<path
											className="zipper"
											d="M24 2v30"
											strokeDasharray="3 3"
										/>
										<rect
											className="pull"
											x="20"
											y="32"
											width="8"
											height="12"
											rx="2"
										/>
									</svg>
									<small>.zip</small>
								</Zip>
								<Current>
									{ ( current && (
										<>
											<b>{ current.label }</b>{ ' ' }
											{ current.tag }
										</>
									) ) ||
										__( 'Getting started…', 'transtrix' ) }
								</Current>
							</Scene>
							<div>
								<Ring
									role="progressbar"
									aria-valuemin={ 0 }
									aria-valuemax={ 100 }
									aria-valuenow={ pct }
								>
									<svg
										viewBox="0 0 100 100"
										aria-hidden="true"
									>
										<circle
											className="bg"
											cx="50"
											cy="50"
											r="42"
										/>
										<circle
											className="fg"
											cx="50"
											cy="50"
											r="42"
											strokeDasharray={ RING }
											strokeDashoffset={
												RING * ( 1 - pct / 100 )
											}
										/>
									</svg>
									<b>{ pct }%</b>
								</Ring>
								<List className="steps">
									{ shown.map( ( row ) => (
										<li
											key={ row.key }
											className={ row.status }
										>
											<span className="n">
												{ row.label }
											</span>
											{ row.tag && (
												<Tag>{ row.tag }</Tag>
											) }
											<Dot
												className={ row.status }
												aria-hidden="true"
											>
												{ 'done' === row.status && '✓' }
											</Dot>
											<Sr>
												{ ( 'done' === row.status &&
													__(
														'done',
														'transtrix'
													) ) ||
													( 'run' === row.status &&
														__(
															'in progress',
															'transtrix'
														) ) ||
													__(
														'waiting',
														'transtrix'
													) }
											</Sr>
										</li>
									) ) }
								</List>
							</div>
						</Stage>
						<div style={ { marginTop: theme.space.s4 } }>
							<Notice tone="warn">
								<p>
									<strong>
										{ __(
											'Keep this tab open until it finishes.',
											'transtrix'
										) }
									</strong>{ ' ' }
									{ __(
										'Closing or reloading the tab, or letting your computer sleep, stops it. Large sites can take a while.',
										'transtrix'
									) }
								</p>
							</Notice>
						</div>
					</>
				) }

				{ done && (
					<>
						<Center>
							<Check viewBox="0 0 72 72" aria-hidden="true">
								<circle cx="36" cy="36" r="32" />
								<path d="M22 37l9 9 19-20" />
							</Check>
							<Title id="transtrix-job-title">
								{ text.doneTitle }
							</Title>
							<Lead aria-live="polite">{ text.doneLead }</Lead>
						</Center>
						{ result }
						<ButtonRow style={ { justifyContent: 'center' } }>
							{ actions }
						</ButtonRow>
						{ footer && <Small>{ footer }</Small> }
					</>
				) }

				{ failed && (
					<>
						<Center>
							<Mark aria-hidden="true">
								<Icon name="warning" />
							</Mark>
							<Title id="transtrix-job-title">
								{ text.failTitle }
							</Title>
							<Lead aria-live="assertive">{ text.failLead }</Lead>
						</Center>
						{ error?.message && (
							<Note tone="danger">
								<strong>
									{ __( 'What happened:', 'transtrix' ) }
								</strong>{ ' ' }
								{ error.message }
							</Note>
						) }
						<ButtonRow style={ { justifyContent: 'center' } }>
							<Button onClick={ onClose }>
								{ __( 'Close', 'transtrix' ) }
							</Button>
							{ failExtra }
							{ onRetry && (
								<Button
									data-primary
									variant="primary"
									onClick={ onRetry }
								>
									<Icon name="arrow-path" />
									{ retryLabel ||
										__( 'Try again', 'transtrix' ) }
								</Button>
							) }
						</ButtonRow>
					</>
				) }
			</Dialog>
		</Backdrop>
	);
};

/**
 * The finished package: name, size and time. Shared by every export.
 *
 * @param {Object} props
 * @param {string} props.name Package file name.
 * @param {string} props.meta Size and time, already formatted.
 */
export const JobFile = ( { name, meta } ) => (
	<File>
		<Icon name="archive" />
		<strong>{ name || __( 'Export package', 'transtrix' ) }</strong>
		<span>{ meta }</span>
	</File>
);

/**
 * A row of result counts. Shared by every import.
 *
 * @param {Object} props
 * @param {Array}  props.items [ [ label, value, tone ] ].
 */
export const JobStats = ( { items } ) => (
	<Stats>
		{ items.map( ( [ label, value, tone ] ) => (
			<div key={ label } className={ tone || '' }>
				<b>{ value ?? 0 }</b>
				<span>{ label }</span>
			</div>
		) ) }
	</Stats>
);

/**
 * A note on the done step: warnings, licences, what was left out.
 *
 * @param {Object} props
 * @param {*}      props.children Note text.
 * @param {string} props.tone     '' or 'danger'.
 */
export const JobNote = ( { children, tone } ) => (
	<Note tone={ tone }>{ children }</Note>
);

/**
 * After a job finishes, the row index the step list has ticked up to:
 * -1 when not revealing, Infinity once every row is ticked.
 *
 * @param {string} state     Modal state.
 * @param {number} stepCount Rows in the step list.
 */
const useReveal = ( state, stepCount ) => {
	const [ index, setIndex ] = useState( -1 );
	const previous = useRef( state );

	useEffect( () => {
		const from = previous.current;

		previous.current = state;

		if ( 'done' !== state || 'running' !== from ) {
			if ( 'done' !== state ) {
				setIndex( -1 );
			}

			return undefined;
		}

		let i = 0;

		setIndex( 0 );

		const id = setInterval( () => {
			i++;
			setIndex( i > stepCount ? Infinity : i );

			if ( i > stepCount ) {
				clearInterval( id );
			}
		}, 180 );

		return () => clearInterval( id );
	}, [ state, stepCount ] );

	// The render where the job lands, before the effect has run.
	if ( 'done' === state && 'running' === previous.current ) {
		return 0;
	}

	return index;
};

/**
 * Seconds since the job started, frozen once it stops.
 *
 * @param {boolean} running
 */
const useElapsed = ( running ) => {
	const [ seconds, setSeconds ] = useState( 0 );

	useEffect( () => {
		if ( ! running ) {
			return undefined;
		}

		const started = Date.now();

		setSeconds( 0 );

		const id = setInterval(
			() => setSeconds( Math.round( ( Date.now() - started ) / 1000 ) ),
			1000
		);

		return () => clearInterval( id );
	}, [ running ] );

	return seconds;
};

/**
 * Seconds as m:ss.
 *
 * @param {number} seconds
 * @return {string} Clock text.
 */
const clock = ( seconds ) =>
	`${ Math.floor( seconds / 60 ) }:${ String( seconds % 60 ).padStart(
		2,
		'0'
	) }`;

const CONFETTI = [ '#0369A1', '#15803D', '#F59E0B', '#EC4899', '#8B5CF6' ];

const Confetti = () => (
	<ConfettiBox aria-hidden="true">
		{ Array.from( { length: 40 }, ( _, i ) => (
			<i
				key={ i }
				style={ {
					left: `${ ( i * 37 ) % 100 }%`,
					background: CONFETTI[ i % CONFETTI.length ],
					animationDelay: `${ ( ( i * 7 ) % 10 ) / 16 }s`,
				} }
			/>
		) ) }
	</ConfettiBox>
);

const Small = styled.p`
	margin: ${ theme.space.s4 } 0 0;
	text-align: center;
	font-size: 13px;
	color: ${ theme.colors.mutedFg };
`;

const Stats = styled.div`
	display: grid;
	grid-template-columns: repeat( auto-fit, minmax( 110px, 1fr ) );
	gap: 10px;
	margin: 0 0 ${ theme.space.s4 };

	div {
		background: ${ theme.colors.bg };
		border-radius: 12px;
		padding: 12px;
		text-align: center;
	}

	b {
		display: block;
		font-size: 22px;
		color: ${ theme.colors.primary };
	}

	.bad b {
		color: ${ theme.status.danger.fg };
	}

	span {
		font-size: 12px;
		color: ${ theme.colors.mutedFg };
	}
`;

const Backdrop = styled.div`
	position: fixed;
	inset: 0;
	background: rgba( 15, 23, 42, 0.55 );
	backdrop-filter: blur( 3px );
	display: flex;
	align-items: center;
	justify-content: center;
	z-index: 100000;
	padding: ${ theme.space.s4 };

	@media ( prefers-reduced-transparency: reduce ) {
		background: rgba( 15, 23, 42, 0.7 );
		backdrop-filter: none;
	}
`;

const Dialog = styled.div`
	position: relative;
	background: ${ theme.colors.card };
	border-radius: 14px;
	box-shadow: 0 20px 50px rgba( 15, 23, 42, 0.18 );
	padding: 28px 32px;
	width: min( 680px, 100% );
	max-height: calc( 100vh - 32px );
	overflow: auto;
	animation: transtrix-modal-in 220ms cubic-bezier( 0.2, 0.9, 0.3, 1.2 );

	@keyframes transtrix-modal-in {
		from {
			opacity: 0;
			transform: scale( 0.96 );
		}
	}

	@media ( max-width: ${ theme.breakpoints.small } ) {
		padding: 24px 18px;
	}

	&[data-settled='yes'],
	${ reduced } {
		animation: none;
	}
`;

const Dashes = styled.div`
	display: flex;
	gap: 6px;
	margin-bottom: 20px;

	i {
		width: 30px;
		height: 4px;
		border-radius: 3px;
		background: ${ theme.colors.border };
		transition: background 300ms;
	}

	.done {
		background: ${ theme.colors.primary };
	}

	.cur {
		background: ${ theme.colors.accent };
	}
`;

const LogoWrap = styled.div`
	display: flex;
	justify-content: center;
`;

const Center = styled.div`
	text-align: center;
`;

const Title = styled.h2`
	margin: 12px 0 6px;
	font-size: 20px;
	text-align: center;
	color: ${ theme.colors.primary };
`;

const Lead = styled.p`
	margin: 0 auto 18px;
	max-width: 460px;
	text-align: center;
	font-size: 13px;
	color: ${ theme.colors.mutedFg };
`;

const List = styled.ul`
	list-style: none;
	margin: 0;
	padding: 0;

	li {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 10px 0;
		border-bottom: 1px solid ${ theme.colors.border };
		font-size: 13.5px;
	}

	li:last-child {
		border: 0;
	}

	.n {
		flex: 1;
		font-weight: 600;
		color: ${ theme.colors.fg };
	}

	&.steps li {
		padding: 7px 0;
		border: 0;
		font-size: 13px;
	}

	&.steps .n {
		font-weight: 400;
		color: ${ theme.colors.mutedFg };
	}

	&.steps .run .n {
		font-weight: 700;
		color: ${ theme.colors.fg };
	}

	&.steps .done .n {
		color: ${ theme.colors.fg };
	}
`;

const Tag = styled.span`
	font-size: 11.5px;
	font-weight: 600;
	padding: 2px 8px;
	border-radius: ${ theme.radiusPill };
	background: ${ theme.colors.bg };
	color: ${ theme.colors.mutedFg };
	font-family: ${ theme.font.mono };
`;

const Dot = styled.span`
	width: 22px;
	height: 22px;
	flex: none;
	border-radius: 50%;
	display: grid;
	place-items: center;
	font-size: 12px;
	color: #fff;
	border: 2px solid ${ theme.colors.borderStrong };

	&.warn {
		border-color: ${ theme.status.update.fg };
		background: ${ theme.status.update.fg };
	}

	&.ok,
	&.done {
		border-color: ${ theme.status.ok.fg };
		background: ${ theme.status.ok.fg };
	}

	&.done {
		animation: transtrix-pop 250ms;
	}

	&.run {
		border: 2.5px solid ${ theme.colors.accentWash };
		border-top-color: ${ theme.colors.accent };
		animation: transtrix-spin 0.8s linear infinite;
	}

	@keyframes transtrix-spin {
		to {
			transform: rotate( 360deg );
		}
	}

	@keyframes transtrix-pop {
		from {
			transform: scale( 0.5 );
		}
	}

	${ reduced } {
		animation: none !important;
	}
`;

const Clocks = styled.div`
	display: flex;
	justify-content: center;
	flex-wrap: wrap;
	gap: 8px;
	margin: 0 0 ${ theme.space.s5 };

	span {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 4px 12px;
		border-radius: ${ theme.radiusPill };
		background: ${ theme.colors.bg };
		border: 1px solid ${ theme.colors.border };
		font-size: 12.5px;
		color: ${ theme.colors.mutedFg };
	}

	.live {
		background: ${ theme.colors.accentWash };
		border-color: transparent;
		color: ${ theme.colors.accent };
	}

	b {
		font-family: ${ theme.font.mono };
		font-size: 13px;
		font-variant-numeric: tabular-nums;
		color: ${ theme.colors.primary };
	}

	i {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: ${ theme.colors.accent };
		animation: transtrix-blink 1.4s ease-in-out infinite;
	}

	@keyframes transtrix-blink {
		50% {
			opacity: 0.25;
		}
	}

	${ reduced } {
		i {
			animation: none;
		}
	}
`;

const Sr = styled.span`
	position: absolute;
	width: 1px;
	height: 1px;
	overflow: hidden;
	clip: rect( 0 0 0 0 );
`;

const Stage = styled.div`
	display: grid;
	grid-template-columns: 1.1fr 1fr;
	gap: 24px;
	align-items: center;

	@media ( max-width: ${ theme.breakpoints.small } ) {
		grid-template-columns: 1fr;
	}
`;

const Scene = styled.div`
	position: relative;
	height: 260px;
	border: 1px solid ${ theme.colors.border };
	border-radius: 12px;
	background: linear-gradient( 180deg, ${ theme.colors.bg }, #fff );
	overflow: hidden;

	@media ( max-width: ${ theme.breakpoints.small } ) {
		height: 200px;
	}

	&.in .site {
		left: auto;
		right: 14px;
	}

	&.in .zip {
		right: auto;
		left: 14px;
	}
`;

const Site = styled.div`
	position: absolute;
	left: 14px;
	top: 50%;
	transform: translateY( -60% );
	width: 104px;
	border: 1px solid ${ theme.colors.border };
	border-radius: 8px;
	background: #fff;
	padding: 6px;
	display: grid;
	gap: 4px;
	overflow: hidden;

	i {
		display: block;
		height: 10px;
		border-radius: 3px;
		background: ${ theme.colors.muted };
	}

	i:first-of-type {
		background: ${ theme.colors.primary };
	}

	i.big {
		height: 28px;
		background: ${ theme.colors.accentWash };
	}

	small {
		font-size: 10px;
		color: ${ theme.colors.mutedFg };
		text-align: center;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
`;

/*
 * The other site, drawn like this one, filling up as the work moves across.
 */
const Target = styled.div`
	position: absolute;
	right: 14px;
	top: 50%;
	transform: translateY( -60% );
	width: 104px;
	border: 1px solid ${ theme.colors.border };
	border-radius: 8px;
	background: #fff;
	padding: 6px;
	display: grid;
	gap: 4px;
	overflow: hidden;
	transition: border-color 300ms;

	i,
	small {
		position: relative;
	}

	i {
		display: block;
		height: 10px;
		border-radius: 3px;
		background: ${ theme.colors.muted };
	}

	i:first-of-type {
		background: ${ theme.colors.primary };
	}

	i.big {
		height: 28px;
		background: ${ theme.colors.accentWash };
	}

	small {
		font-size: 10px;
		color: ${ theme.colors.mutedFg };
		text-align: center;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.fill {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		background: ${ theme.colors.accentWash };
		opacity: 0.6;
		transition: height 400ms;
	}

	&.closed {
		border-color: ${ theme.status.ok.fg };
	}
`;

/*
 * A light sweeping down the site card while the file list is built.
 */
const Beam = styled.span`
	position: absolute;
	left: 0;
	right: 0;
	top: 0;
	height: 14px;
	background: linear-gradient(
		180deg,
		transparent,
		${ theme.colors.accentWash },
		transparent
	);
	border-bottom: 2px solid ${ theme.colors.accent };
	animation: transtrix-scan 1.4s ease-in-out infinite alternate;

	@keyframes transtrix-scan {
		to {
			top: calc( 100% - 14px );
		}
	}

	${ reduced } {
		animation: none;
		top: 50%;
	}
`;

/*
 * Cards leave the site and travel straight across into the zip's mouth on
 * its left side, shrinking as they go in.
 */
const Fly = styled.span`
	position: absolute;
	left: 96px;
	top: calc( 42% + ( var( --i ) - 1 ) * 18px );
	padding: 3px 8px;
	border-radius: 6px;
	background: #fff;
	border: 1px solid ${ theme.colors.border };
	box-shadow: 0 4px 10px rgba( 15, 23, 42, 0.08 );
	font-size: 11px;
	white-space: nowrap;
	max-width: 110px;
	overflow: hidden;
	text-overflow: ellipsis;
	opacity: 0;
	animation: transtrix-fly 1.8s cubic-bezier( 0.5, 0, 0.5, 1 ) infinite;
	animation-delay: calc( var( --i ) * 0.6s );

	@keyframes transtrix-fly {
		0% {
			transform: translateX( 0 ) scale( 0.85 );
			opacity: 0;
		}
		15% {
			opacity: 1;
		}
		50% {
			transform: translate( 60px, -14px ) scale( 1 );
		}
		85% {
			opacity: 1;
		}
		100% {
			transform: translate( 112px, 0 ) scale( 0.3 );
			opacity: 0;
		}
	}

	${ reduced } {
		display: none;
	}
`;

/*
 * The same card as the site, so the two read as a pair: where the items are,
 * and where they are going.
 */
const Zip = styled.div`
	&[hidden] {
		display: none;
	}

	position: absolute;
	right: 14px;
	top: 50%;
	transform: translateY( -60% );
	width: 104px;
	height: 106px;
	border: 1px solid ${ theme.colors.border };
	border-radius: 8px;
	background: #fff;
	overflow: hidden;
	display: grid;
	place-items: center;
	align-content: center;
	gap: 6px;
	transition: border-color 300ms;

	svg {
		position: relative;
		width: 40px;
		height: 48px;
	}

	.body {
		fill: #e8c48a;
	}

	.fold {
		fill: #d9ae68;
	}

	.zipper {
		fill: none;
		stroke: #b98c45;
		stroke-width: 2;
	}

	.pull {
		fill: ${ theme.colors.accent };
	}

	small {
		position: relative;
		font: 700 10px ${ theme.font.mono };
		color: ${ theme.colors.mutedFg };
	}

	.fill {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		background: ${ theme.colors.accentWash };
		transition: height 400ms;
	}

	&.closed {
		border-color: ${ theme.status.ok.fg };
	}

	${ reduced } {
		.fill {
			transition: none;
		}
	}
`;

const Current = styled.div`
	position: absolute;
	left: 14px;
	right: 14px;
	bottom: 12px;
	font-size: 11.5px;
	color: ${ theme.colors.mutedFg };
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	font-family: ${ theme.font.mono };

	b {
		color: ${ theme.colors.fg };
		font-family: ${ theme.font.sans };
	}
`;

const Ring = styled.div`
	position: relative;
	width: 96px;
	height: 96px;
	margin: 0 auto 10px;

	svg {
		width: 100%;
		height: 100%;
		transform: rotate( -90deg );
	}

	circle {
		fill: none;
		stroke-width: 9;
	}

	.bg {
		stroke: ${ theme.colors.bg };
	}

	.fg {
		stroke: ${ theme.colors.accent };
		stroke-linecap: round;
		transition: stroke-dashoffset 400ms;
	}

	b {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		font-size: 19px;
		color: ${ theme.colors.primary };
		font-variant-numeric: tabular-nums;
	}
`;

const Check = styled.svg`
	width: 72px;
	height: 72px;
	display: block;
	margin: 0 auto;

	circle {
		fill: ${ theme.status.ok.wash };
		stroke: ${ theme.status.ok.fg };
		stroke-width: 3;
		stroke-dasharray: 240;
		stroke-dashoffset: 240;
		animation: transtrix-draw 600ms forwards;
	}

	path {
		fill: none;
		stroke: ${ theme.status.ok.fg };
		stroke-width: 5;
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-dasharray: 60;
		stroke-dashoffset: 60;
		animation: transtrix-draw 400ms 500ms forwards;
	}

	@keyframes transtrix-draw {
		to {
			stroke-dashoffset: 0;
		}
	}

	${ reduced } {
		circle,
		path {
			animation: none;
			stroke-dashoffset: 0;
		}
	}
`;

const Mark = styled.span`
	display: grid;
	place-items: center;
	width: 64px;
	height: 64px;
	margin: 0 auto;
	border-radius: 50%;
	background: ${ theme.status.danger.wash };
	color: ${ theme.status.danger.fg };

	svg {
		width: 30px;
		height: 30px;
	}
`;

const File = styled.div`
	display: flex;
	align-items: center;
	gap: ${ theme.space.s3 };
	padding: ${ theme.space.s3 };
	margin-bottom: ${ theme.space.s4 };
	border: 1px solid ${ theme.colors.border };
	border-radius: 8px;
	background: ${ theme.colors.bg };

	svg {
		width: 18px;
		height: 18px;
		flex: none;
		color: ${ theme.colors.mutedFg };
	}

	strong {
		flex: 1;
		font-size: 13.5px;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	span {
		flex: none;
		font-size: 12.5px;
		color: ${ theme.colors.mutedFg };
		font-family: ${ theme.font.mono };
	}
`;

const Note = styled.p`
	margin: ${ theme.space.s3 } 0 ${ theme.space.s4 };
	padding: 10px 12px;
	border-radius: 8px;
	font-size: 13px;
	line-height: 1.5;
	background: ${ ( { tone } ) =>
		'danger' === tone
			? theme.status.danger.wash
			: theme.status.update.wash };
	color: ${ theme.colors.fg };
`;

const ConfettiBox = styled.div`
	position: absolute;
	inset: 0;
	pointer-events: none;
	overflow: hidden;
	border-radius: 18px;

	i {
		position: absolute;
		top: -12px;
		width: 8px;
		height: 14px;
		border-radius: 2px;
		animation: transtrix-fall 2.4s ease-in forwards;
	}

	@keyframes transtrix-fall {
		to {
			transform: translateY( 640px ) rotate( 540deg );
			opacity: 0;
		}
	}

	${ reduced } {
		display: none;
	}
`;
export default JobModal;
