import { useState } from '@wordpress/element';
import styled from '@emotion/styled';
import theme from '../../styles/theme';
import StatTile, { StatGrid } from '../../components/StatTile';
import Notice from '../../components/Notice';
import Button from '../../components/Button';
import { humanizeSlug } from '../../helpers';
import { __, _n, sprintf } from '@wordpress/i18n';

// Rows shown before the broken-links list collapses.
const PREVIEW_ROWS = 3;

/**
 * The dry run, stated plainly: what would be created, changed, left alone, and
 * what cannot be decided without a human.
 * @param {Object}   root0
 * @param {Object}   root0.preview
 * @param {string[]} root0.skipped Content types left out of this import.
 */
const DryRunSummary = ( { preview, skipped = [] } ) => {
	const counts = preview.counts || {};
	const unresolved = Object.entries( preview.unresolved || {} );
	const blockers = preview.blockers || [];
	const skippable = preview.skippable || [];
	const names = ( types ) => types.map( humanizeSlug ).join( ', ' );
	const refused = preview.refused || [];
	const [ showAll, setShowAll ] = useState( false );
	const [ showAllRefused, setShowAllRefused ] = useState( false );
	const shown = showAll ? unresolved : unresolved.slice( 0, PREVIEW_ROWS );
	const shownRefused = showAllRefused
		? refused
		: refused.slice( 0, PREVIEW_ROWS );
	const refusedTypes = [
		...new Set(
			refused.map( ( file ) =>
				( String( file ).split( '.' ).pop() || '' ).toUpperCase()
			)
		),
	]
		.filter( Boolean )
		.join( ', ' );

	if ( blockers.length ) {
		return (
			<Notice tone="danger" icon="lock">
				<p>
					<strong>
						{ __(
							'This package can’t be imported here yet.',
							'transtrix'
						) }
					</strong>
				</p>
				{ blockers.map( ( reason ) => (
					<p key={ reason }>{ reason }</p>
				) ) }
				{ !! skippable.length && (
					<p>
						{ sprintf(
							/* translators: %s: comma-separated content type names. */
							__(
								'Or import everything else and leave out: %s.',
								'transtrix'
							),
							names( skippable )
						) }
					</p>
				) }
			</Notice>
		);
	}

	return (
		<>
			{ !! skipped.length && (
				<Skipped tone="info" icon="archive">
					<p>
						<strong>
							{ sprintf(
								/* translators: %s: comma-separated content type names. */
								__( 'Left out: %s.', 'transtrix' ),
								names( skipped )
							) }
						</strong>
					</p>
					<p>
						{ __(
							'This site has no place to store them, so they are not imported. Everything else is.',
							'transtrix'
						) }
					</p>
				</Skipped>
			) }
			<StatGrid>
				<StatTile
					tone="new"
					label={ __( 'New', 'transtrix' ) }
					value={ counts.create ?? 0 }
					hint={ __( 'Will be added', 'transtrix' ) }
				/>
				<StatTile
					tone="update"
					label={ __( 'Replaced', 'transtrix' ) }
					value={ counts.update ?? 0 }
					hint={ __(
						'Already here, will be overwritten',
						'transtrix'
					) }
				/>
				<StatTile
					tone="skip"
					label={ __( 'No change', 'transtrix' ) }
					value={ counts.skip ?? 0 }
					hint={ __( 'Already here, left as is', 'transtrix' ) }
				/>
				<StatTile
					tone={ unresolved.length ? 'danger' : 'ok' }
					label={
						unresolved.length
							? __( 'Broken links', 'transtrix' )
							: __( 'Images and files', 'transtrix' )
					}
					value={ unresolved.length || counts.media || 0 }
					hint={
						unresolved.length
							? __( 'Links that point nowhere', 'transtrix' )
							: __(
									'Reused if already uploaded here',
									'transtrix'
							  )
					}
				/>
			</StatGrid>

			{ !! refused.length && (
				<Unresolved tone="warn" icon="warning">
					<p>
						<strong>
							{ sprintf(
								/* translators: %d: number of files. */
								_n(
									'%d file will be left out',
									'%d files will be left out',
									refused.length,
									'transtrix'
								),
								refused.length
							) }
						</strong>
					</p>
					<p>
						{ sprintf(
							/* translators: %s: file types in capitals, for example SVG. */
							__(
								'This site does not allow %s uploads.',
								'transtrix'
							),
							refusedTypes
						) }
					</p>
					<ul id="transtrix-refused">
						{ shownRefused.map( ( file ) => (
							<li key={ file }>{ file }</li>
						) ) }
					</ul>
					{ refused.length > PREVIEW_ROWS && (
						<Button
							size="sm"
							aria-expanded={ showAllRefused }
							aria-controls="transtrix-refused"
							onClick={ () =>
								setShowAllRefused( ! showAllRefused )
							}
						>
							{ showAllRefused
								? __( 'Show fewer', 'transtrix' )
								: sprintf(
										/* translators: %d: number of files. */
										__( 'Show all %d', 'transtrix' ),
										refused.length
								  ) }
						</Button>
					) }
				</Unresolved>
			) }

			{ !! unresolved.length && (
				<Unresolved tone="danger" icon="link">
					<p>
						<strong>
							{ __(
								'Some links point to content that is missing from both sites.',
								'transtrix'
							) }
						</strong>
					</p>
					<p>
						{ __(
							'Keeping them would point to unrelated content on this site, so they are removed instead. The report names each one.',
							'transtrix'
						) }
					</p>
					<ul id="transtrix-unresolved">
						{ shown.map( ( [ item, ids ] ) => (
							<li key={ item }>
								<strong>{ item }</strong> —{ ' ' }
								{ sprintf(
									// translators: %s: comma-separated list of ids.
									__( 'missing: %s', 'transtrix' ),
									[].concat( ids ).join( ', ' )
								) }
							</li>
						) ) }
					</ul>
					{ unresolved.length > PREVIEW_ROWS && (
						<Button
							size="sm"
							aria-expanded={ showAll }
							aria-controls="transtrix-unresolved"
							onClick={ () => setShowAll( ! showAll ) }
						>
							{ showAll
								? __( 'Show fewer', 'transtrix' )
								: sprintf(
										/* translators: %d: number of broken links. */
										__( 'Show all %d', 'transtrix' ),
										unresolved.length
								  ) }
						</Button>
					) }
				</Unresolved>
			) }
		</>
	);
};

const Skipped = styled( Notice )`
	margin-bottom: ${ theme.space.s4 };
`;

const Unresolved = styled( Notice )`
	margin-top: ${ theme.space.s4 };

	ul {
		margin: ${ theme.space.s3 } 0;
		padding-left: 18px;
		font-family: ${ theme.font.mono };
		font-size: 12.5px;
		color: ${ theme.colors.mutedFg };
	}
`;

export default DryRunSummary;
