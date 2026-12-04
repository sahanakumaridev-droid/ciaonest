/**
 * @param {string|null|undefined} html
 */
export function plainTextFromHtml(html) {
  return String(html ?? '')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * @param {string|null|undefined} html
 */
export function isRichTextHtml(html) {
  return /<[a-z][\s\S]*>/i.test(String(html ?? ''));
}

/**
 * @param {string|null|undefined} html
 */
export function isEmptyRichText(html) {
  return plainTextFromHtml(html).length === 0;
}
