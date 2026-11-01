import { useEffect, useState } from '@wordpress/element';
import styled from '@emotion/styled';
import { __ } from '@wordpress/i18n';
import { toast } from 'react-toastify';
import Icon from './Icon';
import Tooltip from './Tooltip';
import theme from '../styles/theme';

/**
 * A command or path on one line (full text on hover), with one click to put it on the clipboard.
 *
 * @param {Object} props
 * @param {string} props.value Text shown and copied.
 */
const CopyRow = ( { value } ) => {
	const [ copied, setCopied ] = useState( false );

	useEffect( () => {
		if ( ! copied ) {
			return undefined;
		}
		const timer = setTimeout( () => setCopied( false ), 1500 );
		return () => clearTimeout( timer );
	}, [ copied ] );

	const copy = async () => {
		try {
			await window.navigator.clipboard.writeText( value );
			setCopied( true );
		} catch {
			toast.error(
				__( 'Could not copy. Select the text instead.', 'transtrix' )
			);
		}
	};

	const label = copied
		? __( 'Copied', 'transtrix' )
		: __( 'Copy', 'transtrix' );

	return (
		<Row>
			<code title={ value }>{ value }</code>
			<Tooltip label={ label }>
				<button
					type="button"
					onClick={ copy }
					aria-label={ label }
					data-copied={ copied || undefined }
				>
					<Icon name={ copied ? 'check' : 'copy' } size={ 16 } />
				</button>
			</Tooltip>
			<span className="screen-reader-text" aria-live="polite">
				{ copied ? label : '' }
			</span>
		</Row>
	);
};

const Row = styled.div`
	display: flex;
	align-items: stretch;
	overflow: hidden;
	background: ${ theme.colors.bg };
	border: 1px solid ${ theme.colors.borderStrong };
	border-radius: ${ theme.radius };

	code {
		flex: 1;
		min-width: 0;
		align-self: center;
		padding: ${ theme.space.s2 } ${ theme.space.s3 };
		background: none;
		font-family: ${ theme.font.mono };
		font-size: 12.5px;
		line-height: 1.6;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		color: ${ theme.colors.fg };
	}

	button {
		flex: none;
		display: grid;
		place-items: center;
		width: 40px;
		padding: 0;
		border: 0;
		border-left: 1px solid ${ theme.colors.borderStrong };
		border-radius: 0;
		background: none;
		color: ${ theme.colors.accent };
		cursor: pointer;

		&:hover {
			color: ${ theme.colors.accentDark };
			background: ${ theme.colors.accentWash };
		}

		&[data-copied] {
			color: ${ theme.status.ok.fg };
		}

		&:focus-visible {
			outline: 2px solid ${ theme.colors.accentDark };
			outline-offset: -4px;
		}
	}
`;

export default CopyRow;
