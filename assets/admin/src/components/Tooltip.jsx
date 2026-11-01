import Tippy from '@tippyjs/react';

const Tooltip = ( { label, children } ) => (
	<Tippy content={ label } delay={ [ 200, 0 ] }>
		{ children }
	</Tippy>
);

export default Tooltip;
