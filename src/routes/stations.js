const express = require('express');
const { validationResult, matchedData } = require('express-validator');
const store = require('../store');
const { stationRules } = require('../validators');
const router = express.Router();

router.get('/', (req, res) => {
  const q = (req.query.q || '').toLowerCase();             // ?q=pune
  const list = store.stations().filter((s) => `${s.name} ${s.location}`.toLowerCase().includes(q));
  res.render('stations', { title: 'Stations', list, q: req.query.q || '' });
});

router.get('/new', (req, res) => res.render('station_form', { title: 'Add station', values: {}, errors: {} }));

router.post('/', stationRules, (req, res) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return res.status(422).render('station_form', { title: 'Add station', values: req.body, errors: result.mapped() });
  }
  const s = store.addStation(matchedData(req));
  res.redirect(303, `/stations/${s.id}`);
});

router.get('/:id', (req, res, next) => {
  const station = store.station(req.params.id);
  if (!station) { const e = new Error('Station not found.'); e.status = 404; return next(e); }
  const history = store.readings(station.id).slice(-12).reverse();
  res.render('station', { title: station.name, station, sum: store.summary(station.id), history });
});

router.post('/:id/delete', (req, res, next) => {
  if (!store.removeStation(req.params.id)) { const e = new Error('Station not found.'); e.status = 404; return next(e); }
  res.redirect(303, '/stations');
});
module.exports = router;
