/**
 * Map API notification payloads ↔ header dropdown UI shape.
 */

import {
  Bell, MessageSquare, UserPlus, Home, Star, AlertCircle, CheckCheck,
} from 'lucide-react';

const ICON_STYLES = {
  lead: { icon: UserPlus, iconColor: 'text-emerald-500', iconBg: 'bg-emerald-500/10' },
  message: { icon: MessageSquare, iconColor: 'text-blue-500', iconBg: 'bg-blue-500/10' },
  listing: { icon: Home, iconColor: 'text-violet-500', iconBg: 'bg-violet-500/10' },
  review: { icon: Star, iconColor: 'text-amber-500', iconBg: 'bg-amber-500/10' },
  complaint: { icon: AlertCircle, iconColor: 'text-theme-500', iconBg: 'bg-theme-500/10' },
  booking: { icon: CheckCheck, iconColor: 'text-indigo-500', iconBg: 'bg-indigo-500/10' },
  verification: { icon: AlertCircle, iconColor: 'text-amber-600', iconBg: 'bg-amber-500/10' },
  default: { icon: Bell, iconColor: 'text-[var(--muted-foreground)]', iconBg: 'bg-[var(--muted)]' },
};

/**
 * @param {string|null|undefined} href
 * @param {string} title
 */
function pickIconStyle(href, title, metadata) {
  if (metadata?.type === 'verification_resubmit') return ICON_STYLES.verification;
  const haystack = `${href ?? ''} ${title}`.toLowerCase();
  if (haystack.includes('verification') || haystack.includes('resubmit')) return ICON_STYLES.verification;
  if (haystack.includes('lead')) return ICON_STYLES.lead;
  if (haystack.includes('message')) return ICON_STYLES.message;
  if (haystack.includes('listing') || haystack.includes('propert')) return ICON_STYLES.listing;
  if (haystack.includes('review')) return ICON_STYLES.review;
  if (haystack.includes('complaint')) return ICON_STYLES.complaint;
  if (haystack.includes('booking')) return ICON_STYLES.booking;
  return ICON_STYLES.default;
}

/**
 * Landlord app routes (student hrefs may use /dashboard/*).
 *
 * @param {string|null|undefined} href
 */
export function normalizeNotificationHref(href) {
  if (!href) return null;
  if (href.startsWith('/dashboard/')) {
    return href.replace('/dashboard', '') || '/';
  }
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
  const style = pickIconStyle(row.href, row.title ?? '', row.metadata);

  return {
    id: row.id,
    title: row.title ?? 'Notification',
    body: row.body ?? '',
    time: formatRelativeTime(row.createdAt),
    read: row.isRead ?? !!row.readAt,
    href: normalizeNotificationHref(row.href),
    ...style,
  };
}

export default mapNotificationRow;
