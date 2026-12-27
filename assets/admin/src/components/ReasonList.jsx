import { useState } from '@wordpress/element';
import styled from '@emotion/styled';
import { __, sprintf } from '@wordpress/i18n';
import Icon from './Icon';
import theme from '../styles/theme';

const PREVIEW = 5;

/**
 * Items with a reason each, showing the first few until expanded.
 * @param {Object} root0
 * @param {string} root0.title
 * @param {Array}  root0.items Each { item, reason }.
 * @param {string} root0.tone  A theme.status key.
 */
const ReasonList = ( { title, items, tone = 'update' } ) => {
	const [ expanded, setExpanded ] = useState( false );
	const visible = expanded ? items : items.slice( 0, PREVIEW );

	return (
		<List tone={ tone }>
			<h3>
				<Icon name="warning" size={ 16 } />
				{ title }
			</h3>
			<ul>
				{ visible.map( ( row, index ) => (
					<li key={ `${ row.item }-${ index }` }>
						<span>{ row.reason }</span>
						<code>{ row.item }</code>
					</li>
				) ) }
			</ul>
			{ items.length > PREVIEW && (
				<MoreToggle
					type="button"
					aria-expanded={ expanded }
					onClick={ () => setExpanded( ! expanded ) }
				>
					{ expanded
						? __( 'Show fewer', 'transtrix' )
						: sprintf(
								// translators: %d: total number of items in the list.
								__( 'Show all %d', 'transtrix' ),
								items.length
						  ) }
				</MoreToggle>
			) }
		</List>
	);
};

const List = styled( 'section', {
	shouldForwardProp: ( prop ) => 'tone' !== prop,
} )`
	margin-top: ${ theme.space.s4 };
	border: 1px solid ${ theme.colors.border };
	border-radius: ${ theme.radius };
	overflow: hidden;

	h3 {
		display: flex;
		align-items: center;
		gap: ${ theme.space.s2 };
		margin: 0;
		padding: ${ theme.space.s2 } ${ theme.space.s3 };
		font-size: 13px;
		color: ${ ( { tone } ) => theme.status[ tone ].fg };
		background: ${ ( { tone } ) => theme.status[ tone ].wash };
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: flex;
		flex-direction: column;
		gap: 2px;
		margin: 0;
		padding: ${ theme.space.s2 } ${ theme.space.s3 };
		font-size: 13px;
		color: ${ theme.colors.fg };
	}

	li + li {
		border-top: 1px solid ${ theme.colors.border };
	}

	code {
		font-family: ${ theme.font.mono };
		font-size: 12px;
		color: ${ theme.colors.mutedFg };
		background: none;
		padding: 0;
	}
`;

const MoreToggle = styled.button`
	display: block;
	width: 100%;
	padding: ${ theme.space.s2 } ${ theme.space.s3 };
	border: 0;
	border-top: 1px solid ${ theme.colors.border };
	background: transparent;
	color: ${ theme.colors.accent };
	font-size: 13px;
	font-weight: 600;
	text-align: left;
	cursor: pointer;

	&:hover {
		background: ${ theme.colors.muted };
	}

	&:focus-visible {
		outline: 2px solid ${ theme.colors.accent };
		outline-offset: -2px;
	}
`;

export default ReasonList;
