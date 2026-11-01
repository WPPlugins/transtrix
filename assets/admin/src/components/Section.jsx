import styled from '@emotion/styled';
import theme from '../styles/theme';

/**
 * <Section title sub> — the one heading pattern every screen uses.
 * @param {Object} root0
 * @param {string} root0.title
 * @param {*}      root0.sub
 * @param {*}      root0.actions
 * @param {*}      root0.children
 */
const Section = ( { title, sub, actions, children, ...rest } ) => (
	<Wrap { ...rest }>
		{ ( title || actions ) && (
			<Head>
				<div>
					{ title && <h2>{ title }</h2> }
					{ sub && <p>{ sub }</p> }
				</div>
				{ actions && <div className="actions">{ actions }</div> }
			</Head>
		) }
		{ children }
	</Wrap>
);

const Wrap = styled.section`
	margin-bottom: ${ theme.space.s6 };
`;

const Head = styled.header`
	display: flex;
	align-items: flex-start;
	gap: ${ theme.space.s4 };
	margin-bottom: ${ theme.space.s4 };

	h2 {
		margin: 0;
		font-size: 16px;
		font-weight: 600;
		color: ${ theme.colors.primary };
	}

	p {
		margin: ${ theme.space.s1 } 0 0;
		font-size: 13px;
		color: ${ theme.colors.mutedFg };
	}

	.actions {
		margin-left: auto;
	}
`;

export const Split = styled.div`
	display: grid;
	grid-template-columns: minmax( 0, 1fr ) minmax( 0, 400px );
	gap: ${ theme.space.s5 };
	align-items: start;

	@media ( max-width: ${ theme.breakpoints.wide } ) {
		grid-template-columns: 1fr;
	}
`;

// Height of a Section head with a one-line sub: h2 + sub margin + sub + head margin.
const HEAD_HEIGHT = `calc( 16px * 1.3 + ${ theme.space.s1 } + 13px * 1.5 + ${ theme.space.s4 } )`;

export const Aside = styled.aside`
	display: flex;
	flex-direction: column;
	gap: ${ theme.space.s4 };
	min-width: 0;

	/* Opt-in: start level with the first card, not with the section heading beside it. */
	&[data-offset] {
		margin-top: ${ HEAD_HEIGHT };

		@media ( max-width: ${ theme.breakpoints.wide } ) {
			margin-top: 0;
		}
	}

	h3 {
		margin: 0 0 ${ theme.space.s3 };
		font-size: 13px;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: ${ theme.colors.mutedFg };
	}

	ul {
		margin: 0;
		padding-left: 18px;
		color: ${ theme.colors.mutedFg };
		font-size: 13px;
	}

	li + li {
		margin-top: ${ theme.space.s3 };
	}

	ul[data-ticks] {
		list-style: none;
		padding-left: 0;
	}

	ul[data-ticks] li {
		position: relative;
		padding-left: 24px;
		line-height: 1.5;
	}

	ul[data-ticks] li::before {
		content: '';
		position: absolute;
		left: 0;
		top: 1px;
		width: 16px;
		height: 16px;
		border-radius: 50%;
		background: ${ theme.status.ok.wash }
			url( "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%2315803D' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3.5 8.5l3 3 6-6'/%3E%3C/svg%3E" )
			center / 12px no-repeat;
	}
`;

export const Grid = styled.div`
	display: grid;
	grid-template-columns: repeat(
		${ ( props ) => props.columns || 2 },
		minmax( 0, 1fr )
	);
	gap: ${ theme.space.s4 };

	@media ( max-width: ${ theme.breakpoints.medium } ) {
		grid-template-columns: 1fr;
	}
`;

export default Section;
