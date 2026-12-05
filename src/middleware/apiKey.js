// Route-level middleware: sensors must send header  x-api-key: <API_KEY>
module.exports = function requireApiKey(req, res, next) {
  const expected = process.env.API_KEY || 'demo-key';
  if (req.get('x-api-key') !== expected) {
    const err = new Error('Missing or invalid API key.');
    err.status = 401;
    return next(err);
  }
  next();
};
