/**
 * Resolve media URLs from the API (absolute or relative /uploads/... paths).
 */

import { uploadsBaseUrl } from './publicEnv.js';

const UPLOAD_ORIGIN = uploadsBaseUrl();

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
