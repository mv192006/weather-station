const { body } = require('express-validator');
const store = require('./store');

exports.stationRules = [
  body('name').trim().isLength({ min: 3, max: 50 }).withMessage('Station name must be 3 to 50 characters.').escape(),
  body('location').trim().isLength({ min: 2, max: 80 }).withMessage('Enter a location, like "Nashik, Maharashtra".').escape(),
  body('latitude').isFloat({ min: -90, max: 90 }).withMessage('Latitude must be between -90 and 90.').toFloat(),
  body('longitude').isFloat({ min: -180, max: 180 }).withMessage('Longitude must be between -180 and 180.').toFloat(),
  body('elevation').isFloat({ min: -100, max: 9000 }).withMessage('Elevation must be between -100 and 9000 m.').toFloat()
];

exports.readingRules = [
  body('stationId').custom((v) => {
    if (!store.station(v)) throw new Error('Choose a station from the list.');
    return true;
  }),
  body('temperature').isFloat({ min: -60, max: 60 }).withMessage('Temperature must be between -60 and 60 °C.').toFloat(),
  body('humidity').isFloat({ min: 0, max: 100 }).withMessage('Humidity must be between 0 and 100 %.').toFloat(),
  body('pressure').isFloat({ min: 870, max: 1085 }).withMessage('Pressure must be between 870 and 1085 hPa.').toFloat(),
  body('windSpeed').isFloat({ min: 0, max: 250 }).withMessage('Wind speed must be between 0 and 250 km/h.').toFloat(),
  body('rainfall').isFloat({ min: 0, max: 500 }).withMessage('Rainfall must be between 0 and 500 mm.').toFloat(),
  body('recordedAt').optional({ values: 'falsy' })
    .isISO8601().withMessage('Enter a valid date and time.')
    .custom((v) => { if (new Date(v) > new Date()) throw new Error('Time cannot be in the future.'); return true; })
];
