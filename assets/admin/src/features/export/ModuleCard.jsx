import styled from '@emotion/styled';
import { Link } from 'react-router-dom';
import theme from '../../styles/theme';
import Icon from '../../components/Icon';
import SourceLogo from '../../components/SourceLogo';
import Chip from '../../components/Chip';
import StatusPill from '../../components/StatusPill';
import Button from '../../components/Button';
import { __ } from '@wordpress/i18n';
import { typeLabel } from '../../helpers';

const formatCount = ( value ) => new Intl.NumberFormat().format( value );

const ModuleCard = ( { module: item } ) => {
	const counts = item.counts || {};
	const types = item.post_types || Object.keys( counts );
	const total = types.reduce(
		( sum, type ) => sum + Number( counts[ type ] || 0 ),
		0
	);

	return (
		<Card data-available={ item.available ? 'yes' : 'no' }>
			<Head>
				<span className="ico">
					<SourceLogo moduleId={ item.id } size={ 44 } />
				</span>
				<div className="id">
					<div className="row">
						<h3>{ item.label }</h3>
						{ item.available ? (
							<StatusPill tone="ok">
								{ __( 'Available', 'transtrix' ) }
							</StatusPill>
						) : (
							<StatusPill tone="skip" icon="lock">
								{ __( 'Not active', 'transtrix' ) }
							</StatusPill>
						) }
					</div>
					{ !! item.source && (
						<p className="source">{ item.source }</p>
					) }
				</div>
			</Head>

			{ !! item.description && (
				<Description>{ item.description }</Description>
			) }

			{ /*
			 * Types + Foot are one bottom-anchored block (Bottom carries the
			 * margin-top: auto, not Types). Cards in a grid row stretch to the
			 * tallest sibling, so pinning this block to the card's bottom edge —
			 * instead of letting it sit right under a description of whatever
			 * length — keeps the chip row and footer lined up across every card,
			 * short description or long.
			 */ }
			<Bottom>
				{ !! types.length && (
					<Types>
						{ types.map( ( type ) => (
							<Chip key={ type } title={ type }>
								{ undefined !== counts[ type ] && (
									<b>{ formatCount( counts[ type ] ) }</b>
								) }
								{ typeLabel( item.type_labels, type ) }
							</Chip>
						) ) }
					</Types>
				) }

				<Foot>
					<Count>
						<b>{ formatCount( total ) }</b>
						{ __( 'items to export', 'transtrix' ) }
					</Count>
					{ item.available && (
						<Button
							as={ Link }
							to={ `/export/${ item.id }` }
							variant="primary"
						>
							{ __( 'Configure export', 'transtrix' ) }
							<Icon name="arrow-right" size={ 15 } />
						</Button>
					) }
				</Foot>
			</Bottom>
		</Card>
	);
};

const Card = styled.article`
	display: flex;
	flex-direction: column;
	padding: ${ theme.space.s5 };
	background: ${ theme.colors.card };
	border: 1px solid ${ theme.colors.border };
	border-radius: ${ theme.radiusLg };
	box-shadow: ${ theme.shadow };
	transition:
		box-shadow ${ theme.ease },
		border-color ${ theme.ease };

	&:hover {
		box-shadow: ${ theme.shadowLift };
		border-color: ${ theme.colors.borderStrong };
	}

	&[data-available='no'] {
		background: #fcfdfe;
		border-style: dashed;
		box-shadow: none;
	}

	&[data-available='no'] .ico {
		filter: grayscale( 1 );
		opacity: 0.6;
	}

	&[data-available='no'] h3 {
		color: ${ theme.colors.mutedFg };
	}
`;

const Head = styled.header`
	display: flex;
	align-items: center;
	gap: ${ theme.space.s3 };

	.ico {
		flex: none;
		width: 44px;
		height: 44px;
		border-radius: ${ theme.radius };
		display: grid;
		place-items: center;
	}

	.id {
		flex: 1 1 auto;
		min-width: 0;
	}

	.row {
		display: flex;
		align-items: center;
		gap: ${ theme.space.s3 };
	}

	.row > span {
		margin-left: auto;
	}

	h3 {
		margin: 0;
		font-size: 17px;
		font-weight: 700;
		letter-spacing: -0.01em;
		color: ${ theme.colors.primary };
	}

	.source {
		margin: 2px 0 0;
		font-size: 13px;
		color: ${ theme.colors.mutedFg };
	}
`;

const Description = styled.p`
	margin: ${ theme.space.s4 } 0 0;
	font-size: 13.5px;
	line-height: 1.55;
	color: ${ theme.colors.mutedFg };
`;

const Bottom = styled.div`
	margin-top: auto;
`;

const Types = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: ${ theme.space.s2 };
	margin: ${ theme.space.s4 } 0 ${ theme.space.s5 };
`;

const Count = styled.span`
	display: flex;
	flex-direction: column;
	white-space: nowrap;
	font-size: 13px;
	color: ${ theme.colors.mutedFg };

	b {
		line-height: 1.2;
		font-size: 20px;
		font-weight: 700;
		color: ${ theme.colors.primary };
	}
`;

const Foot = styled.footer`
	margin-top: auto;
	padding-top: ${ theme.space.s4 };
	border-top: 1px solid ${ theme.colors.border };
	display: flex;
	align-items: center;
	gap: ${ theme.space.s3 };

	> :last-child {
		margin-left: auto;
		white-space: nowrap;
	}
`;

export default ModuleCard;
