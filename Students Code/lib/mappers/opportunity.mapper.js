export const OPPORTUNITY_CATEGORY_LABELS = {
  FREE_COURSE: 'Free course',
  INTERNSHIP: 'Internship',
  STUDY_NOTES: 'Study notes',
  SCHOLARSHIP: 'Scholarship',
  WORKSHOP: 'Workshop',
  TOOL: 'Tool / resource',
  GENERAL: 'General',
};

export const OPPORTUNITY_CATEGORIES = Object.keys(OPPORTUNITY_CATEGORY_LABELS);

/**
 * @param {object|null} row
 */
export function mapOpportunityCard(row) {
  if (!row) return null;

  return {
    id: row.id,
    title: row.title,
    category: row.category,
    categoryLabel: OPPORTUNITY_CATEGORY_LABELS[row.category] ?? row.category,
    summary: row.summary,
    provider: row.provider,
    externalUrl: row.externalUrl,
    attachmentUrl: row.attachmentUrl,
    coverImageUrl: row.coverImageUrl,
    tags: row.tags ?? [],
    isPinned: row.isPinned,
    expiresAt: row.expiresAt,
    university: row.university,
    city: row.city,
    saved: Boolean(row.saved),
  };
}

export default mapOpportunityCard;
