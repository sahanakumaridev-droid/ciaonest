/**
 * Map API notification payloads for student header dropdown.
 */

/**
 * @param {string|null|undefined} href
 */
export function normalizeStudentNotificationHref(href) {
  if (!href) return '/dashboard';
  if (href.startsWith('/dashboard') || href.startsWith('/properties')) return href;
  if (href.startsWith('/')) return `/dashboard${href}`;
  return href;
}

/**
 * @param {string|null|undefined} iso
 */
function formatRelativeTime(iso) {
  if (!iso) return '';
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`;
  return new Date(iso).toLocaleDateString('en-PK', { month: 'short', day: 'numeric' });
}

/**
 * @param {object|null} row
 */
export function mapNotificationRow(row) {
  if (!row) return null;

  return {
    id: row.id,
    title: row.title ?? 'Notification',
    body: row.body ?? '',
    time: formatRelativeTime(row.createdAt),
    read: row.isRead ?? !!row.readAt,
    href: normalizeStudentNotificationHref(row.href),
  };
}

export default mapNotificationRow;
