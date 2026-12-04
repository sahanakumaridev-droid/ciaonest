const LOCALE = 'en-PK';

const TIME_12H = {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
};

/**
 * @param {string|null|undefined} iso
 */
export function formatTime12h(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString(LOCALE, TIME_12H);
}

/**
 * @param {string|null|undefined} iso
 */
export function formatDateTime12h(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString(LOCALE, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    ...TIME_12H,
  });
}
