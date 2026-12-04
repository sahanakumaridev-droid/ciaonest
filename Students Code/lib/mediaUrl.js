const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:5000/api/v1';
const UPLOAD_ORIGIN =
  process.env.NEXT_PUBLIC_UPLOADS_BASE_URL
  ?? API_BASE.replace(/\/api\/v1\/?$/, '');

/** Encode each path segment so spaces (e.g. WhatsApp filenames) load correctly. */
function encodeUrlPath(path) {
  return path
    .split('/')
    .map((segment) => {
      if (!segment) return segment;
      try {
        return encodeURIComponent(decodeURIComponent(segment));
      } catch {
        return encodeURIComponent(segment);
      }
    })
    .join('/');
}

/**
 * @param {string|null|undefined} url
 * @returns {string|null}
 */
export function resolveMediaUrl(url) {
  if (!url) return null;
  if (/^(https?:|blob:|data:)/i.test(url)) {
    try {
      const parsed = new URL(url);
      parsed.pathname = encodeUrlPath(parsed.pathname);
      return parsed.toString();
    } catch {
      return url;
    }
  }
  const path = url.startsWith('/') ? url : `/${url}`;
  return `${UPLOAD_ORIGIN}${encodeUrlPath(path)}`;
}

export default resolveMediaUrl;
