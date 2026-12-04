'use strict';

const BLOCKED_REDIRECT_PREFIXES = [
  '/login',
  '/signup',
  '/forgot-password',
  '/reset-password',
  '/auth/google/callback',
];

/**
 * @param {string|null|undefined} path
 * @param {string} [fallback]
 */
function getSafeOAuthRedirectPath(path, fallback = '/dashboard') {
  if (!path || typeof path !== 'string') return fallback;
  const trimmed = path.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return fallback;
  if (BLOCKED_REDIRECT_PREFIXES.some(
    (prefix) => trimmed === prefix
      || trimmed.startsWith(`${prefix}/`)
      || trimmed.startsWith(`${prefix}?`),
  )) {
    return fallback;
  }
  return trimmed;
}

module.exports = {
  getSafeOAuthRedirectPath,
};
