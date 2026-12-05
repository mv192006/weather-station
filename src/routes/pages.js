const express = require('express');
const store = require('../store');
const router = express.Router();

router.get('/', (req, res) => {
  const cards = store.stations().map((s) => ({ ...s, ...store.summary(s.id) }));
  const withData = cards.filter((c) => c.latest);
  const warmest = withData.length ? withData.reduce((a, b) => (b.latest.temperature > a.latest.temperature ? b : a)) : null;
  const coolest = withData.length ? withData.reduce((a, b) => (b.latest.temperature < a.latest.temperature ? b : a)) : null;
  const alertCount = cards.reduce((n, c) => n + c.alerts.length, 0);
  res.render('dashboard', { title: 'Dashboard', cards, warmest, coolest, alertCount });
});
router.get('/about', (req, res) => res.render('about', { title: 'How it works' }));
router.get('/crash', (req, res, next) => next(new Error('Demo server error')));
module.exports = router;
