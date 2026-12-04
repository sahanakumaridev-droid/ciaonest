/**
 * Public URLs for the landlord app.
 *
 * Vite inlines VITE_* at build time. A dev `.env.local` on the production
 * server overrides `.env`, so a production build can ship with localhost.
 * The register city list then never loads and the account form stays blocked.
 * On a ciaonest.com host, ignore those localhost values.
 */

const PRODUCTION_API_BASE = 'https://api.ciaonest.com/api/v1';
const PRODUCTION_SOCKET = 'https://api.ciaonest.com';
const PRODUCTION_SITE = 'https://ciaonest.com';

function isProductionHost() {
  if (typeof window === 'undefined') return false;
  return /(^|\.)ciaonest\.com$/i.test(window.location.hostname);
}

function isLocalUrl(url) {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(String(url ?? ''));
}

function pick(envValue, productionValue, localFallback) {
  if (isProductionHost() && (!envValue || isLocalUrl(envValue))) {
    return productionValue;
  }
  return envValue || (isProductionHost() ? productionValue : localFallback);
}

export function apiBaseUrl() {
  return pick(
    import.meta.env.VITE_API_BASE_URL,
    PRODUCTION_API_BASE,
    'http://localhost:5000/api/v1',
  );
}

export function socketUrl() {
  return pick(
    import.meta.env.VITE_SOCKET_URL,
    PRODUCTION_SOCKET,
    'http://localhost:5000',
  );
}

export function uploadsBaseUrl() {
  const fromEnv = import.meta.env.VITE_UPLOADS_BASE_URL;
  if (fromEnv && !(isProductionHost() && isLocalUrl(fromEnv))) return fromEnv;
  return apiBaseUrl().replace(/\/api\/v1\/?$/, '');
}

export function publicSiteUrl() {
  return pick(
    import.meta.env.VITE_PUBLIC_SITE_URL,
    PRODUCTION_SITE,
    'http://localhost:3000',
  );
}
