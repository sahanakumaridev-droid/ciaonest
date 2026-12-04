'use strict';

const ALLOWED_ORIGINS = (
  process.env.CORS_ALLOWED_ORIGINS ??
  process.env.CORS_ORIGINS ??
  ''
)
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const corsOptions = {
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    if (ALLOWED_ORIGINS.includes(origin)) {
      return callback(null, true);
    }
    // Local apps are opened as both localhost and 127.0.0.1
    try {
      const url = new URL(origin);
      const localHost = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
      const localPort = ['3000', '5173', '5174', '5000'].includes(url.port);
      if (process.env.NODE_ENV !== 'production' && localHost && localPort) {
        return callback(null, true);
      }
    } catch {
      // ignore invalid origin
    }
    callback(new Error(`CORS: origin ${origin} not allowed`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
  exposedHeaders: ['X-Request-ID'],
  maxAge: 86400,
};

module.exports = corsOptions;
