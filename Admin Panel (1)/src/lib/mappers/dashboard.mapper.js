/**
 * Map GET /admin/overview ↔ admin dashboard UI shape.
 */

function formatNumber(n) {
  if (n == null) return '0';
  return Number(n).toLocaleString('en-PK');
}

/** @param {string|null|undefined} iso */
function formatTableDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-PK', { month: 'short', day: 'numeric' });
}

/** @param {string} isoDate YYYY-MM-DD */
function formatChartDay(isoDate) {
  const d = new Date(`${isoDate}T12:00:00`);
  return d.toLocaleDateString('en-PK', { month: 'short', day: 'numeric' });
}

/**
 * @param {Array<{ date: string, students: number, landlords: number, total: number }>|undefined} series
 */
export function mapRegistrationSeries(series) {
  if (!series?.length) return [];
  return series.map((row) => ({
    date: formatChartDay(row.date),
    students: row.students ?? 0,
    landlords: row.landlords ?? 0,
    total: row.total ?? 0,
  }));
}

const USER_STATUS_LABELS = {
  ACTIVE: 'Active',
  PENDING: 'Pending',
  SUSPENDED: 'Suspended',
  DELETED: 'Deleted',
};

const COMPLAINT_STATUS_LABELS = {
  PENDING: 'Pending',
  UNDER_REVIEW: 'Under Review',
  AWAITING_RESPONSE: 'Awaiting',
  RESOLVED: 'Resolved',
  REJECTED: 'Rejected',
};

const COMPLAINT_TYPE_LABELS = {
  PROPERTY: 'Property',
  LANDLORD: 'Landlord',
  LISTING: 'Listing',
  PLATFORM: 'Platform',
  PAYMENT: 'Payment',
  SAFETY: 'Safety',
};

/**
 * @param {object|null} raw
 */
export function mapAdminDashboardOverview(raw) {
  if (!raw) {
    return {
      stats: [],
      listingStatusData: [],
      complaintsData: [],
      engagementData: [],
      recentStudents: [],
      recentComplaints: [],
      registrationSeriesData: [],
    };
  }

  const u = raw.users ?? {};
  const p = raw.properties ?? {};
  const c = raw.complaints ?? {};
  const e = raw.engagement ?? {};
  const plat = raw.platform ?? {};

  const stats = [
    {
      key: 'students',
      label: 'Total Students',
      value: formatNumber(u.students),
      change: u.studentsPending > 0 ? `${formatNumber(u.studentsPending)} pending` : 'All active',
      up: u.studentsPending === 0,
      iconKey: 'users',
    },
    {
      key: 'landlords',
      label: 'Total Landlords',
      value: formatNumber(u.landlords),
      change:
        u.landlordsPendingVerification > 0
          ? `${formatNumber(u.landlordsPendingVerification)} awaiting verification`
          : 'Verification clear',
      up: u.landlordsPendingVerification === 0,
      iconKey: 'building',
    },
    {
      key: 'activeListings',
      label: 'Active Listings',
      value: formatNumber(p.active),
      change: `${formatNumber(p.total)} total listings`,
      up: true,
      iconKey: 'home',
    },
    {
      key: 'pendingListings',
      label: 'Pending Approvals',
      value: formatNumber(p.pending),
      change: p.reported > 0 ? `${formatNumber(p.reported)} reported` : 'Queue for review',
      up: p.pending === 0,
      iconKey: 'clock',
    },
    {
      key: 'complaints',
      label: 'Open Complaints',
      value: formatNumber(c.open ?? e.complaintsPending),
      change: c.pending > 0 ? `${formatNumber(c.pending)} new` : 'None open',
      up: (c.open ?? 0) === 0,
      iconKey: 'alert',
    },
    {
      key: 'leads',
      label: 'New Leads',
      value: formatNumber(e.leadsNew),
      change: `${formatNumber(e.leadsTotal)} total leads`,
      up: true,
      iconKey: 'trending',
    },
    {
      key: 'reviews',
      label: 'Reviews',
      value: formatNumber(e.reviewsTotal),
      change:
        e.reviewsFlagged > 0
          ? `${formatNumber(e.reviewsFlagged)} flagged`
          : 'Live on property pages',
      up: (e.reviewsFlagged ?? 0) === 0,
      iconKey: 'star',
    },
    {
      key: 'jobs',
      label: 'Jobs Posted',
      value: formatNumber(plat.jobsActive),
      change: `${formatNumber(e.bookingsOpen)} open bookings`,
      up: true,
      iconKey: 'briefcase',
    },
  ];

  const listingStatusData = [
    { name: 'Active', value: p.active ?? 0, color: '#10b981' },
    { name: 'Pending', value: p.pending ?? 0, color: '#f59e0b' },
    { name: 'Rejected', value: p.rejected ?? 0, color: '#A51C30' },
    { name: 'Archived', value: p.archived ?? 0, color: '#6b7280' },
  ].filter((row) => row.value > 0);

  const complaintsData = [
    { status: 'Resolved', count: c.resolved ?? 0 },
    { status: 'Pending', count: c.pending ?? 0 },
    { status: 'Under Review', count: c.underReview ?? 0 },
    { status: 'Awaiting', count: c.awaiting ?? 0 },
    { status: 'Rejected', count: c.rejected ?? 0 },
  ].filter((row) => row.count > 0);

  const engagementData = [
    { label: 'New leads', count: e.leadsNew ?? 0 },
    { label: 'Open bookings', count: e.bookingsOpen ?? 0 },
    { label: 'Flagged reviews', count: e.reviewsFlagged ?? 0 },
  ];

  const recentStudents = (raw.recentStudents ?? []).map((s) => ({
    id: s.id,
    name: s.name,
    university: s.university ?? '—',
    status: USER_STATUS_LABELS[s.status] ?? s.status,
    date: formatTableDate(s.createdAt),
  }));

  const recentComplaints = (raw.recentComplaints ?? []).map((c) => ({
    id: c.id,
    subject: c.subject,
    type: COMPLAINT_TYPE_LABELS[c.type] ?? c.type,
    status: COMPLAINT_STATUS_LABELS[c.status] ?? c.status,
    date: formatTableDate(c.createdAt),
  }));

  const registrationSeriesData = mapRegistrationSeries(raw.analytics?.registrationSeries);

  return {
    stats,
    listingStatusData,
    complaintsData,
    engagementData,
    registrationSeriesData,
    recentStudents,
    recentComplaints,
    navBadges: raw.navBadges ?? null,
    complaints: raw.complaints ?? null,
    notifications: raw.notifications ?? [],
    _raw: raw,
  };
}

export default mapAdminDashboardOverview;
