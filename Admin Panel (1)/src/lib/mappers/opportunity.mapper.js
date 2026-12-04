/** @param {string|null|undefined} iso */
function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' });
}

export const OPPORTUNITY_CATEGORY_LABELS = {
  FREE_COURSE: 'Free course',
  INTERNSHIP: 'Internship',
  STUDY_NOTES: 'Study notes',
  SCHOLARSHIP: 'Scholarship',
  WORKSHOP: 'Workshop',
  TOOL: 'Tool / resource',
  GENERAL: 'General',
};

export const UI_TO_OPPORTUNITY_CATEGORY = Object.fromEntries(
  Object.entries(OPPORTUNITY_CATEGORY_LABELS).map(([api, ui]) => [ui, api]),
);

const STATUS_TO_UI = {
  ACTIVE: 'active',
  EXPIRED: 'expired',
  DRAFT: 'draft',
  ARCHIVED: 'archived',
};

/**
 * @param {object|null} row
 */
export function mapOpportunityRow(row) {
  if (!row) return null;

  return {
    id: row.id,
    title: row.title,
    category: OPPORTUNITY_CATEGORY_LABELS[row.category] ?? row.category,
    categoryRaw: row.category,
    summary: row.summary,
    description: row.description,
    provider: row.provider ?? '—',
    externalUrl: row.externalUrl,
    attachmentUrl: row.attachmentUrl,
    coverImageUrl: row.coverImageUrl,
    tags: row.tags ?? [],
    university: row.university?.shortName ?? row.university?.name ?? 'All universities',
    universityId: row.universityId,
    city: row.city ?? '—',
    status: STATUS_TO_UI[row.status] ?? row.status?.toLowerCase?.(),
    statusRaw: row.status,
    isPinned: row.isPinned,
    startsAt: formatDate(row.startsAt),
    expiresAt: formatDate(row.expiresAt),
    startsAtRaw: row.startsAt,
    expiresAtRaw: row.expiresAt,
    views: row.viewCount ?? 0,
    clicks: row.clickCount ?? 0,
    downloads: row.downloadCount ?? 0,
    saves: row.saveCount ?? 0,
    sortOrder: row.sortOrder ?? 0,
    posted: formatDate(row.createdAt),
    _raw: row,
  };
}

export default mapOpportunityRow;
