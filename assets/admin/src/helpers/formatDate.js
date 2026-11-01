import { dateI18n, getSettings } from '@wordpress/date';

/**
 * Dates in the site's Settings → General date and time formats and timezone.
 * @param {string} value
 */
export const formatDate = ( value ) => {
	if ( ! value ) {
		return '';
	}

	const date = value instanceof Date ? value : new Date( value );

	if ( Number.isNaN( date.getTime() ) ) {
		return '';
	}

	const { formats } = getSettings();

	return dateI18n( `${ formats.date } ${ formats.time }`, date );
};

export const formatBytes = ( bytes ) => {
	const units = [ 'B', 'KB', 'MB', 'GB' ];
	let value = Number( bytes ) || 0;
	let unit = 0;

	while ( value >= 1024 && unit < units.length - 1 ) {
		value /= 1024;
		unit += 1;
	}

	return `${ value.toFixed( unit === 0 ? 0 : 1 ) } ${ units[ unit ] }`;
};
