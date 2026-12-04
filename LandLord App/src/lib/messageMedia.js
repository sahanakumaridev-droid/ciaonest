/**
 * Infer message media type from API value or URL extension.
 * @param {string|null|undefined} mediaType
 * @param {string|null|undefined} url
 * @returns {'IMAGE'|'DOCUMENT'|'VIDEO'|null}
 */
export function inferMediaType(mediaType, url) {
  if (mediaType === 'IMAGE' || mediaType === 'DOCUMENT' || mediaType === 'VIDEO') {
    return mediaType;
  }
  if (!url) return null;
  const path = url.split('?')[0].toLowerCase();
  if (/\.(jpe?g|png|gif|webp|bmp|svg)$/.test(path)) return 'IMAGE';
  if (/\.(pdf|doc|docx)$/.test(path)) return 'DOCUMENT';
  return null;
}

/**
 * @param {string|null|undefined} url
 */
export function isImageMediaUrl(url) {
  return inferMediaType(null, url) === 'IMAGE';
}

export default inferMediaType;
