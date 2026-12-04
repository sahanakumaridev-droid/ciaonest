const BLOCKED_PREFIXES = [
  '/login',
  '/signup',
  '/forgot-password',
  '/reset-password',
  '/auth/google/callback',
];

/**
 * Prevent open redirects — allow in-app paths only.
 *
 * @param {string|null|undefined} path
 * @param {string} [fallback]
 */
export function getSafeRedirectPath(path, fallback = '/dashboard') {
  if (!path || typeof path !== 'string') return fallback;
  const trimmed = path.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return fallback;
  if (BLOCKED_PREFIXES.some((prefix) => trimmed === prefix || trimmed.startsWith(`${prefix}/`) || trimmed.startsWith(`${prefix}?`))) {
    return fallback;
  }
  return trimmed;
}

/**
 * Read redirect target from query string (`redirect_url` preferred, `redirect` legacy).
 *
 * @param {URLSearchParams|{ get: (key: string) => string | null }|null|undefined} searchParams
 */
export function getRedirectParam(searchParams) {
  if (!searchParams?.get) return undefined;
  return searchParams.get('redirect_url') ?? searchParams.get('redirect') ?? undefined;
}

/**
 * @param {'login'|'signup'} page
 * @param {string} [returnPath]
 */
export function buildAuthPageUrl(page, returnPath) {
  const safe = getSafeRedirectPath(returnPath);
  const params = new URLSearchParams({ redirect_url: safe });
  return `/${page}?${params.toString()}`;
}

/**
 * @param {string} pathname
 * @returns {string}
 */
export function buildLoginRedirectUrl(pathname) {
  return buildAuthPageUrl('login', pathname);
}

/**
 * @param {string} pathname
 * @returns {string}
 */
export function buildSignupRedirectUrl(pathname) {
  return buildAuthPageUrl('signup', pathname);
}

/**
 * @param {string} basePath — `/login` or `/signup`
 * @param {string} [returnPath]
 */
export function appendRedirectParam(basePath, returnPath) {
  const safe = getSafeRedirectPath(returnPath);
  const params = new URLSearchParams({ redirect_url: safe });
  return `${basePath}?${params.toString()}`;
}
