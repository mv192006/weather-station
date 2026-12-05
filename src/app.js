const path = require('path');
const express = require('express');
const requestLogger = require('./middleware/requestLogger');
const securityHeaders = require('./middleware/securityHeaders');
const rateLimit = require('./middleware/rateLimit');
const { notFound, errorHandler } = require('./middleware/errors');

const app = express();
app.set('trust proxy', 1);
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// Template helpers: SVG sparkline points, area polygon, thermal tone, and relative time
app.locals.spark = (vals) => {
  if (!vals || vals.length < 2) return '';
  const min = Math.min(...vals), max = Math.max(...vals), span = (max - min) || 1;
  return vals.map((v, i) => (i / (vals.length - 1) * 200).toFixed(1) + ',' + (38 - ((v - min) / span) * 34).toFixed(1)).join(' ');
};
app.locals.sparkArea = (vals) => {
  const pts = app.locals.spark(vals);
  return pts ? `${pts} 200,42 0,42` : '';
};
app.locals.tempTone = (t) => {
  if (t == null) return 'muted';
  if (t <= 8) return 'cold';
  if (t <= 22) return 'cool';
  if (t <= 32) return 'warm';
  return 'hot';
};
app.locals.timeAgo = (iso) => {
  if (!iso) return 'No data';
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  return hrs < 24 ? `${hrs}h ago` : `${Math.floor(hrs / 24)}d ago`;
};

app.use(requestLogger);
app.use(securityHeaders);
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use((req, res, next) => { res.locals.currentPath = req.path; next(); });

app.use('/', require('./routes/pages'));
app.use('/stations', require('./routes/stations'));
app.use('/readings', require('./routes/readings'));
app.use('/api', rateLimit({ windowMs: 60000, max: 60 }), require('./routes/api'));

app.use(notFound);
app.use(errorHandler);
module.exports = app;
