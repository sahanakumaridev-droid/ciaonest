'use strict';

/**
 * Startup configuration validator (same pattern as ocean-erp).
 * Exits before the server binds if required env vars are missing.
 */

const REQUIRED = [
  'DATABASE_URL',
  'REDIS_URL',
  'JWT_ACCESS_SECRET',
  'JWT_REFRESH_SECRET',
  'NODE_ENV',
];

function validateConfig() {
  const missing = REQUIRED.filter((key) => !process.env[key]);

  const cors =
    process.env.CORS_ALLOWED_ORIGINS ?? process.env.CORS_ORIGINS ?? '';
  if (!cors.trim()) {
    missing.push('CORS_ALLOWED_ORIGINS (or CORS_ORIGINS)');
  }

  if (missing.length > 0) {
    console.error('[STARTUP] Missing required environment variables:');
    missing.forEach((key) => console.error(`  - ${key}`));
    process.exit(1);
  }
}

module.exports = validateConfig;
