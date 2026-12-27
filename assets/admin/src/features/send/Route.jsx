import styled from '@emotion/styled';
import theme from '../../styles/theme';
import { Icon, Skeleton, StatusPill } from '../../components';

/**
 * Two sites and the line between them. The line carries the connection state,
 * so one glance says where content is going and whether the way is open.
 *
 * @param {Object}  props
 * @param {string}  props.from      Host of the sending site.
 * @param {string}  props.fromLabel Caption over it.
 * @param {string}  props.to        Host of the receiving site; empty before connecting.
 * @param {string}  props.toLabel   Caption over it.
 * @param {string}  props.empty     What the receiving box says before connecting.
 * @param {boolean} props.loading   The receiving site is being contacted.
 * @param {string}  props.tone      StatusPill tone for the line: skip | update | new | danger | ok.
 * @param {string}  props.icon      Icon on the pill.
 * @param {string}  props.label     Text on the pill.
 */
const Route = ( {
	from,
	fromLabel,
	to,
	toLabel,
	empty,
	loading = false,
	tone = 'skip',
	icon,
	label,
} ) => (
	<Wrap role="group" data-tone={ tone }>
		<Site>
			<span className="ico">
				<Icon name="globe" size={ 16 } />
			</span>
			<span className="txt">
				<span className="k">{ fromLabel }</span>
				<span className="n">{ from }</span>
			</span>
		</Site>
		<Link>
			<span className="line" aria-hidden="true" />
			<span className="pill" aria-live="polite">
				<StatusPill tone={ tone } icon={ icon }>
					{ label }
				</StatusPill>
			</span>
		</Link>
		<Site
			data-empty={ ! to && ! loading ? 'yes' : undefined }
			aria-busy={ loading || undefined }
		>
			<span className="ico">
				<Icon name="globe" size={ 16 } />
			</span>
			<span className="txt">
				<span className="k">{ toLabel }</span>
				{ loading ? (
					<Skeleton width="120px" height="13px" />
				) : (
					<span className="n">{ to || empty }</span>
				) }
			</span>
		</Site>
	</Wrap>
);

const Wrap = styled.div`
	display: grid;
	grid-template-columns:
		minmax( 0, 1fr ) minmax( 110px, 150px )
		minmax( 0, 1fr );
	align-items: center;
	margin: 0 0 ${ theme.space.s4 };

	.line {
		position: absolute;
		left: 0;
		right: 0;
		top: 50%;
		border-top: 2px dashed ${ theme.colors.borderStrong };
	}

	&[data-tone='new'] .line {
		border-top: 2px solid ${ theme.colors.accent };
	}

	&[data-tone='ok'] .line {
		border-top: 2px solid ${ theme.status.ok.fg };
	}

	&[data-tone='danger'] .line {
		border-top: 2px dashed ${ theme.status.danger.fg };
	}

	@media ( max-width: ${ theme.breakpoints.small } ) {
		grid-template-columns: 1fr;
		gap: ${ theme.space.s2 };

		.line {
			display: none;
		}
	}
`;

const Site = styled.div`
	display: flex;
	align-items: center;
	gap: ${ theme.space.s2 };
	min-width: 0;
	padding: ${ theme.space.s2 } ${ theme.space.s3 };
	background: ${ theme.colors.bg };
	border: 1px solid ${ theme.colors.border };
	border-radius: ${ theme.radiusLg };
	text-align: left;

	&[data-empty] {
		background: transparent;
		border-style: dashed;
		border-color: ${ theme.colors.borderStrong };
	}

	.ico {
		display: grid;
		place-items: center;
		flex: none;
		width: 28px;
		height: 28px;
		border-radius: ${ theme.radius };
		background: ${ theme.colors.accentWash };
		color: ${ theme.colors.accent };
	}

	&[data-empty] .ico {
		background: ${ theme.colors.muted };
		color: ${ theme.colors.mutedFg };
	}

	.txt {
		min-width: 0;
		flex: 1 1 auto;
	}

	.k {
		display: block;
		font-size: 12px;
		color: ${ theme.colors.mutedFg };
	}

	.n {
		display: block;
		font-family: ${ theme.font.mono };
		font-size: 12.5px;
		font-weight: 600;
		color: ${ theme.colors.primary };
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	&[data-empty] .n {
		font-family: ${ theme.font.sans };
		font-weight: 500;
		color: ${ theme.colors.mutedFg };
	}
`;

const Link = styled.div`
	position: relative;
	display: grid;
	place-items: center;
	height: 36px;

	.pill {
		position: relative;
		padding: 0 ${ theme.space.s2 };
		background: ${ theme.colors.card };
	}

	@media ( max-width: ${ theme.breakpoints.small } ) {
		height: auto;
		justify-items: start;
	}
`;

export default Route;
