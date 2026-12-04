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

const ALLOWED_TAGS = new Set([
  'P', 'BR', 'STRONG', 'B', 'EM', 'I', 'U', 'UL', 'OL', 'LI',
  'H1', 'H2', 'H3', 'BLOCKQUOTE', 'A',
  'TABLE', 'THEAD', 'TBODY', 'TR', 'TH', 'TD',
  'SPAN', 'FONT',
]);

const SAFE_COLOR_RE = /^(#[0-9a-f]{3,8}|rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)|rgba\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*(0|0?\.\d+|1)\s*\)|[a-z]+)$/i;

/**
 * Keep only a safe CSS color from a style attribute.
 * @param {string|null} style
 */
function safeColorFromStyle(style) {
  if (!style) return null;
  const match = String(style).match(/(?:^|;)\s*color\s*:\s*([^;]+)/i);
  if (!match) return null;
  const color = match[1].trim();
  return SAFE_COLOR_RE.test(color) ? color : null;
}

/**
 * Sanitize rich-text HTML for safe display (browser only).
 *
 * @param {string} dirty
 */
export function sanitizeRichTextHtml(dirty) {
  if (!dirty || typeof dirty !== 'string') return '';
  if (typeof window === 'undefined') return plainTextFromHtml(dirty);

  const doc = new DOMParser().parseFromString(dirty, 'text/html');

  function walk(node) {
    const children = [...node.childNodes];
    for (const child of children) {
      if (child.nodeType !== Node.ELEMENT_NODE) continue;

      if (!ALLOWED_TAGS.has(child.tagName)) {
        const parent = child.parentNode;
        if (!parent) continue;
        while (child.firstChild) parent.insertBefore(child.firstChild, child);
        parent.removeChild(child);
        walk(parent);
        continue;
      }

      if (child.tagName === 'A') {
        const href = child.getAttribute('href');
        [...child.attributes].forEach((attr) => child.removeAttribute(attr.name));
        if (href && /^https?:\/\//i.test(href.trim())) {
          child.setAttribute('href', href.trim());
          child.setAttribute('rel', 'noopener noreferrer');
          child.setAttribute('target', '_blank');
        }
        walk(child);
        continue;
      }

      if (child.tagName === 'SPAN') {
        const color = safeColorFromStyle(child.getAttribute('style'));
        [...child.attributes].forEach((attr) => child.removeAttribute(attr.name));
        if (color) child.setAttribute('style', `color: ${color}`);
        walk(child);
        continue;
      }

      if (child.tagName === 'FONT') {
        const color = child.getAttribute('color');
        [...child.attributes].forEach((attr) => child.removeAttribute(attr.name));
        if (color && SAFE_COLOR_RE.test(color.trim())) {
          child.setAttribute('color', color.trim());
        }
        walk(child);
        continue;
      }

      [...child.attributes].forEach((attr) => child.removeAttribute(attr.name));
      walk(child);
    }
  }

  walk(doc.body);
  return doc.body.innerHTML;
}
