const rateLimit = require('express-rate-limit');

const memberLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: 'Too many login attempts, please try again after 15 minutes',
  keyGenerator: (req) => {
    return req.ip + req.body.phone;
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = memberLoginLimiter;
