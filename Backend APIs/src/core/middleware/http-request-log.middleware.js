'use strict';

/** Skip CORS preflight — no meaningful API work. */
function shouldLog(req) {
  return req.method !== 'OPTIONS';
}

const PATH_COL_WIDTH = 52;

function formatDuration(ms) {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

/**
 * Log each request on finish: method + path | status | duration
 * Example: GET /api/v1/students/me........................  200    24ms
 */
function httpRequestLogMiddleware(req, res, next) {
  if (!shouldLog(req) || process.env.NODE_ENV === 'test') return next();

  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    const path = req.originalUrl?.split('?')[0] ?? req.url;
    const name = `${req.method} ${path}`;
    const padded = name.length >= PATH_COL_WIDTH
      ? `${name.slice(0, PATH_COL_WIDTH - 1)}…`
      : name.padEnd(PATH_COL_WIDTH, '.');

    const status = String(res.statusCode);
    const time = formatDuration(durationMs);

    // Plain line — easy to scan in dev / PM2 (not Winston JSON).
    console.log(`${padded} ${status.padStart(3)}  ${time.padStart(8)}`);
  });

  next();
}

module.exports = httpRequestLogMiddleware;
