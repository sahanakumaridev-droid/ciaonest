/**
 * Map GET /landlords/me/overview ↔ dashboard UI shape.
 */

import { LEAD_CHANNEL_LABELS } from './lead.mapper.js';

/**
 * @param {string} isoDate — YYYY-MM-DD
 */
function formatChartDate(isoDate) {
  if (!isoDate) return '';
  const d = new Date(`${isoDate}T12:00:00`);
  return d.toLocaleDateString('en-PK', { month: 'short', day: 'numeric' });
}

/**
 * @param {string|null|undefined} iso
 */
function formatTableDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-PK', { month: 'short', day: 'numeric' });
}

function formatNumber(n) {
  if (n == null) return '0';
  return Number(n).toLocaleString('en-PK');
}

/**
 * @param {object|null} raw
 */
export function mapDashboardOverview(raw) {
  if (!raw) {
    return {
      stats: [],
      viewsSeries: [],
      leadsByChannel: [],
      recentLeads: [],
    };
  }

  const s = raw.stats ?? {};

  const stats = [
    {
      key: 'activeListings',
      label: 'Active Listings',
      value: formatNumber(s.activeListings),
      change: s.pendingListings > 0 ? `${s.pendingListings} pending` : 'All live',
      up: true,
    },
    {
      key: 'views30d',
      label: 'Views (30d)',
      value: formatNumber(s.views30d),
      change: `${formatNumber(s.leads30d)} message leads`,
      up: true,
    },
    {
      key: 'newLeads',
      label: 'New Engagement',
      value: formatNumber(s.newLeads),
      change: 'Awaiting contact',
      up: s.newLeads > 0,
    },
    {
      key: 'unreadMessages',
      label: 'Unread Messages',
      value: formatNumber(s.unreadMessages),
      change: s.unreadMessages > 0 ? 'Reply soon' : 'Inbox clear',
      up: s.unreadMessages === 0,
    },
    {
      key: 'avgRating',
      label: 'Avg. Rating',
      value: s.avgRating != null ? String(s.avgRating) : '—',
      change: s.unansweredReviews > 0 ? `${s.unansweredReviews} need reply` : 'All replied',
      up: s.unansweredReviews === 0,
    },
    {
      key: 'openComplaints',
      label: 'Open Complaints',
      value: formatNumber(s.openComplaints),
      change: s.openComplaints > 0 ? 'Action needed' : 'None open',
      up: s.openComplaints === 0,
    },
  ];

  const viewsSeries = (raw.viewsSeries ?? []).map((row) => ({
    date: formatChartDate(row.date),
    views: row.views ?? 0,
    leads: row.leads ?? 0,
  }));

  const leadsByChannel = (raw.leadsByChannel ?? []).map((row) => ({
    channel: row.channel ?? LEAD_CHANNEL_LABELS[row.channel] ?? row.channel,
    count: row.count ?? 0,
  }));

  const recentLeads = (raw.recentLeads ?? []).map((lead) => ({
    id: lead.id,
    name: lead.studentName ?? 'Guest',
    property: lead.propertyTitle ?? 'Property',
    channel: lead.channel ?? '—',
    date: formatTableDate(lead.createdAt),
  }));

  return { stats, viewsSeries, leadsByChannel, recentLeads };
}

/**
 * Sidebar and header badge counts keyed by route or nav key.
 * @param {object|null} raw — GET /landlords/me/overview payload
 */
export function mapLandlordNavBadges(raw) {
  const s = raw?.stats ?? {};
  return {
    leads: s.newLeads ?? 0,
    bookings: s.pendingBookings ?? 0,
    reviews: s.unansweredReviews ?? 0,
    complaints: s.openComplaints ?? 0,
    '/listings/pending': s.pendingListings ?? 0,
  };
}

export default mapDashboardOverview;
