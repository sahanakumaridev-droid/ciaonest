/**
 * Replace {{placeholders}} in SEO strings (property detail templates).
 *
 * @param {string|undefined|null} text
 * @param {Record<string, string|number|undefined>} vars
 */
export function applySeoTemplate(text, vars = {}) {
  if (!text) return text ?? '';
  return Object.entries(vars).reduce((out, [key, value]) => {
    const token = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
    return out.replace(token, value != null ? String(value) : '');
  }, text);
}

export default applySeoTemplate;
