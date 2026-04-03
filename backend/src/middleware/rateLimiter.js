const rateLimit = require('express-rate-limit');

const windowMs = parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000; // 15 min
const max = parseInt(process.env.RATE_LIMIT_MAX) || 100;
const orderMax = parseInt(process.env.ORDER_RATE_LIMIT_MAX) || 10;

const createLimiter = (options) =>
  rateLimit({
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({
        success: false,
        message: 'Too many requests — please try again later',
      });
    },
    ...options,
  });

/** General API rate limiter: 100 req / 15 min */
const generalLimiter = createLimiter({ windowMs, max });

/** Strict limiter for order creation: 10 req / 15 min per IP */
const orderLimiter = createLimiter({ windowMs, max: orderMax });

/** Auth limiter for login route: 5 req / 15 min per IP */
const authLimiter = createLimiter({ windowMs, max: 5 });

module.exports = { generalLimiter, orderLimiter, authLimiter };
