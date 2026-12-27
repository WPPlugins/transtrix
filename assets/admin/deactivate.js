/**
 * Gives Transtrix's Freemius deactivation form an id to style, and the close
 * button, Escape key and focus handling of the app's own Modal.
 */
( function () {
	const reason = document.querySelector( '.transtrix-reason' );
	const modal = reason && reason.closest( '.fs-modal' );

	if ( ! modal ) {
		return;
	}

	const dialog = modal.querySelector( '.fs-modal-dialog' );
	const header = modal.querySelector( '.fs-modal-header' );
	const title = header.querySelector( 'h4' );
	const cancel = modal.querySelector( '.button-close' );
	const close = document.createElement( 'button' );
	let opener = null;

	modal.id = 'transtrix-deactivate';
	title.id = 'transtrix-deactivate-title';
	dialog.setAttribute( 'role', 'dialog' );
	dialog.setAttribute( 'aria-modal', 'true' );
	dialog.setAttribute( 'aria-labelledby', title.id );

	close.type = 'button';
	close.className = 'transtrix-close';
	close.setAttribute( 'aria-label', window.transtrixDeactivate.close );
	header.append( close );

	// Cancel first, the action last, as in every other Transtrix dialog.
	cancel.parentNode.insertBefore(
		cancel,
		modal.querySelector( '.button-deactivate' )
	);

	// Freemius closes the form on any click outside its body and footer, which
	// includes the title. Only the close button and the backdrop should.
	dialog.addEventListener( 'click', ( event ) => {
		if (
			event.target === dialog ||
			( header.contains( event.target ) && event.target !== close )
		) {
			event.stopPropagation();
		}
	} );

	document.addEventListener( 'keydown', ( event ) => {
		if ( 'Escape' === event.key && modal.classList.contains( 'active' ) ) {
			close.click();
		}
	} );

	new window.MutationObserver( () => {
		if ( modal.classList.contains( 'active' ) ) {
			opener = modal.ownerDocument.activeElement;
			modal.querySelector( 'input[type="radio"]' ).focus();
		} else if ( opener ) {
			opener.focus();
			opener = null;
		}
	} ).observe( modal, { attributeFilter: [ 'class' ] } );
} )();
