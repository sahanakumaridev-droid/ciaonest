'use strict';

const IS_DEV = process.env.NODE_ENV !== 'production';

if (IS_DEV) {
  const noop = (_req, _res, next) => next();
  module.exports = { apiLimiter: noop, authLimiter: noop, searchLimiter: noop };
} else {
  const rateLimit = require('express-rate-limit');
  const { default: RedisStore } = require('rate-limit-redis');
  const redis = require('../../config/redis');

  function makeStore(prefix) {
    try {
      return new RedisStore({
        sendCommand: (...args) => redis.call(...args),
        prefix,
      });
    } catch {
      return undefined;
    }
  }

  const windowMs = parseInt(process.env.RATE_LIMIT_WINDOW_MS ?? '60000', 10);
  const apiMax = parseInt(process.env.RATE_LIMIT_MAX ?? '200', 10);
  const authMax = parseInt(process.env.AUTH_RATE_LIMIT_MAX ?? process.env.RATE_LIMIT_MAX ?? '200', 10);
  const searchMax = parseInt(process.env.SEARCH_RATE_LIMIT_MAX ?? '200', 10);

  const apiLimiter = rateLimit({
    windowMs,
    max: apiMax,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    store: makeStore('rl:api:'),
    message: {
      success: false,
      message: 'Too many requests, please try again later.',
    },
  });

  const authLimiter = rateLimit({
    windowMs,
    max: authMax,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    store: makeStore('rl:auth:'),
    message: {
      success: false,
      message: 'Too many authentication attempts, please wait.',
    },
  });

  const searchLimiter = rateLimit({
    windowMs,
    max: searchMax,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    store: makeStore('rl:search:'),
    message: {
      success: false,
      message: 'Too many AI search requests, please try again shortly.',
    },
  });

  module.exports = { apiLimiter, authLimiter, searchLimiter };
}
