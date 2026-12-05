// Tiny in-memory rate limiter (per IP, fixed window).
module.exports = function rateLimit({ windowMs, max }) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const rec = hits.get(req.ip);
    if (!rec || now - rec.start > windowMs) { hits.set(req.ip, { start: now, count: 1 }); return next(); }
    rec.count++;
    if (rec.count > max) {
      res.set('Retry-After', Math.ceil((rec.start + windowMs - now) / 1000));
      const err = new Error('Too many requests. Try again in a minute.');
      err.status = 429;
      return next(err);
    }
    next();
  };
};
