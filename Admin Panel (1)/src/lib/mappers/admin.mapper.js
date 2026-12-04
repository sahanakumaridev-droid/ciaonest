import { Home, User, AlertCircle, Star, Briefcase, MessageSquare } from 'lucide-react';

const NOTIF_ICONS = {
  property: { icon: Home, iconColor: 'text-violet-500', iconBg: 'bg-violet-500/10' },
  landlord: { icon: User, iconColor: 'text-blue-500', iconBg: 'bg-blue-500/10' },
  complaint: { icon: AlertCircle, iconColor: 'text-theme-500', iconBg: 'bg-theme-500/10' },
  review: { icon: Star, iconColor: 'text-amber-500', iconBg: 'bg-amber-500/10' },
  lead: { icon: MessageSquare, iconColor: 'text-teal-500', iconBg: 'bg-teal-500/10' },
  job: { icon: Briefcase, iconColor: 'text-indigo-500', iconBg: 'bg-indigo-500/10' },
  student: { icon: User, iconColor: 'text-emerald-500', iconBg: 'bg-emerald-500/10' },
};

/** @param {string} iso */
function relativeTime(iso) {
  if (!iso) return '';
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days > 1 ? 's' : ''} ago`;
}

/**
 * Sidebar badge counts keyed by route path.
 * @param {object|null} raw
 */
export function mapNavBadges(source) {
  if (!source) return {};
  const b = source.navBadges ?? source;
  const complaints = source.complaints ?? source._raw?.complaints ?? {};
  return {
    '/students/pending': b.studentsPending ?? 0,
    '/students/inquiries': b.leadsNew ?? 0,
    '/landlords/verification': b.landlordsPendingVerification ?? 0,
    '/properties/pending': b.propertiesPending ?? 0,
    '/properties/reported': b.propertiesReported ?? 0,
    '/complaints/pending': b.complaintsPending ?? 0,
    '/complaints/awaiting': complaints.awaiting ?? 0,
    '/properties/reviews/flagged': b.reviewsFlagged ?? 0,
    '/jobs/applications': b.jobApplicationsNew ?? 0,
    '/ledger': b.ledgerProofsPending ?? 0,
  };
}

/**
 * @param {object[]} items
 * @param {Set<string>} readIds
 */
function inferNotificationType(n) {
  if (n.type) return n.type;
  if (n.metadata?.type === 'ledger_payment_proof') return 'landlord';
  if (n.metadata?.type) return n.metadata.type;
  const href = n.href ?? '';
  if (href.includes('/ledger')) return 'landlord';
  if (href.includes('landlord')) return 'landlord';
  if (href.includes('complaint')) return 'complaint';
  if (href.includes('review')) return 'review';
  if (href.includes('job')) return 'job';
  if (href.includes('student') || href.includes('inquir')) return 'lead';
  if (href.includes('propert')) return 'property';
  return 'property';
}

/**
 * @param {object|null} n
 */
export function mapApiNotification(n) {
  if (!n) return null;
  const type = inferNotificationType(n);
  const style = NOTIF_ICONS[type] ?? NOTIF_ICONS.property;
  return {
    id: n.id,
    type,
    href: n.href,
    title: n.title,
    body: n.body,
    time: relativeTime(n.createdAt),
    read: Boolean(n.isRead ?? n.readAt),
    isPersisted: true,
    ...style,
  };
}

export function mapAdminNotifications(items = [], readIds = new Set()) {
  return items.map((n) => {
    const type = inferNotificationType(n);
    const style = NOTIF_ICONS[type] ?? NOTIF_ICONS.property;
    const id = n.id;
    return {
      id,
      type,
      href: n.href,
      title: n.title,
      body: n.body,
      time: relativeTime(n.createdAt),
      read: n.isRead ?? readIds.has(id),
      isPersisted: typeof id === 'number',
      ...style,
    };
  });
}

export default mapNavBadges;
