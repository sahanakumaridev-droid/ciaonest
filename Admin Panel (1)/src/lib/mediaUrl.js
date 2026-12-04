const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api/v1';
const UPLOAD_ORIGIN = API_BASE.replace(/\/api\/v1\/?$/, '');

/**
 * @param {string|null|undefined} url
 * @returns {string|null}
 */
export function resolveMediaUrl(url) {
  if (!url) return null;
  if (/^(https?:|blob:|data:)/i.test(url)) return url;
  const path = url.startsWith('/') ? url : `/${url}`;
  return `${UPLOAD_ORIGIN}${path}`;
}

export default resolveMediaUrl;
