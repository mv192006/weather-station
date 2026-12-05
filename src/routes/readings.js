const express = require('express');
const { validationResult, matchedData } = require('express-validator');
const store = require('../store');
const { readingRules } = require('../validators');
const router = express.Router();

router.get('/new', (req, res) => {
  res.render('reading_form', { title: 'Log a reading', stations: store.stations(), values: { stationId: req.query.station || '' }, errors: {} });
});

router.post('/', readingRules, (req, res) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return res.status(422).render('reading_form', { title: 'Log a reading', stations: store.stations(), values: req.body, errors: result.mapped() });
  }
  const data = matchedData(req);
  data.recordedAt = data.recordedAt ? new Date(data.recordedAt).toISOString() : new Date().toISOString();
  store.addReading(data);
  res.redirect(303, `/stations/${data.stationId}`);
});
module.exports = router;
