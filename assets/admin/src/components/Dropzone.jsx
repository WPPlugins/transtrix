import { useRef, useState } from '@wordpress/element';
import styled from '@emotion/styled';
import theme from '../styles/theme';
import Icon from './Icon';
import Button from './Button';
import { __ } from '@wordpress/i18n';

/**
 * Drag-and-drop or click. The file is handed straight to onFile.
 * @param {Object}   root0
 * @param {Function} root0.onFile
 * @param {string}   root0.accept
 * @param {boolean}  root0.busy
 * @param {string}   root0.title
 * @param {*}        root0.hint
 */
const Dropzone = ( { onFile, accept = '.zip', busy = false, title, hint } ) => {
	const inputRef = useRef( null );
	const [ over, setOver ] = useState( false );

	const take = ( file ) => {
		if ( file && ! busy ) {
			onFile( file );
		}
	};

	return (
		<Zone
			data-over={ over ? 'yes' : 'no' }
			onDragOver={ ( event ) => {
				event.preventDefault();
				setOver( true );
			} }
			onDragLeave={ () => setOver( false ) }
			onDrop={ ( event ) => {
				event.preventDefault();
				setOver( false );
				take( event.dataTransfer.files?.[ 0 ] );
			} }
		>
			<Icon name="upload" size={ 40 } />
			<h3>
				{ title ||
					__( 'Drop a package here, or choose a file', 'transtrix' ) }
			</h3>
			{ hint && <p>{ hint }</p> }
			<Button
				variant="primary"
				disabled={ busy }
				onClick={ () => inputRef.current?.click() }
			>
				{ busy
					? __( 'Uploading…', 'transtrix' )
					: __( 'Choose file', 'transtrix' ) }
			</Button>
			<input
				ref={ inputRef }
				type="file"
				accept={ accept }
				hidden
				onChange={ ( event ) => {
					take( event.target.files?.[ 0 ] );
					event.target.value = '';
				} }
			/>
		</Zone>
	);
};

const Zone = styled.div`
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	flex: 1;
	gap: ${ theme.space.s3 };
	padding: ${ theme.space.s6 } ${ theme.space.s5 };
	text-align: center;
	background: ${ theme.colors.card };
	border: 2px dashed ${ theme.colors.borderStrong };
	border-radius: ${ theme.radiusLg };
	transition:
		border-color ${ theme.ease },
		background ${ theme.ease };

	&:hover,
	&[data-over='yes'] {
		border-color: ${ theme.colors.accent };
		background: ${ theme.colors.accentWash };
	}

	> svg {
		color: ${ theme.colors.mutedFg };
	}

	h3 {
		margin: 0;
		font-size: 16px;
		color: ${ theme.colors.primary };
	}

	p {
		margin: 0;
		font-size: 13px;
		color: ${ theme.colors.mutedFg };
	}
`;

export default Dropzone;
