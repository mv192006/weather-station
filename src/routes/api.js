const express = require('express');
const { validationResult, matchedData } = require('express-validator');
const store = require('../store');
const requireApiKey = require('../middleware/apiKey');
const { readingRules } = require('../validators');
const router = express.Router();

router.get('/stations', (req, res) => res.json(store.stations()));

router.get('/stations/:id/readings', (req, res, next) => {
  if (!store.station(req.params.id)) { const e = new Error('Station not found.'); e.status = 404; return next(e); }
  const limit = Math.min(parseInt(req.query.limit, 10) || 24, 200);
  res.json(store.readings(req.params.id).slice(-limit));
});

router.get('/stations/:id/summary', (req, res, next) => {
  if (!store.station(req.params.id)) { const e = new Error('Station not found.'); e.status = 404; return next(e); }
  res.json(store.summary(req.params.id));
});

// Sensors post here; protected by API key middleware
router.post('/readings', requireApiKey, readingRules, (req, res) => {
  const result = validationResult(req);
  if (!result.isEmpty()) return res.status(422).json({ errors: result.mapped() });
  const data = matchedData(req);
  data.recordedAt = data.recordedAt ? new Date(data.recordedAt).toISOString() : new Date().toISOString();
  res.status(201).json(store.addReading(data));
});
module.exports = router;
