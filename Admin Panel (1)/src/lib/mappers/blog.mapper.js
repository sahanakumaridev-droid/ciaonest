/** @param {string|null|undefined} iso */
function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' });
}

export const BLOG_CATEGORY_OPTIONS = [
  'Housing Tips',
  'Student Life',
  'Guides',
  'News',
  'University',
  'General',
];

const STATUS_TO_UI = {
  ACTIVE: 'active',
  DRAFT: 'draft',
  ARCHIVED: 'archived',
};

/**
 * @param {object|null} row
 */
export function mapBlogRow(row) {
  if (!row) return null;

  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt ?? '',
    content: row.content,
    coverImageUrl: row.coverImageUrl,
    category: row.category ?? '—',
    categoryRaw: row.category,
    tags: row.tags ?? [],
    status: STATUS_TO_UI[row.status] ?? row.status?.toLowerCase?.(),
    statusRaw: row.status,
    isFeatured: Boolean(row.isFeatured),
    publishedAt: formatDate(row.publishedAt),
    publishedAtRaw: row.publishedAt,
    views: row.viewCount ?? 0,
    metaTitle: row.metaTitle ?? '',
    metaDescription: row.metaDescription ?? '',
    metaKeywords: row.metaKeywords ?? '',
    ogTitle: row.ogTitle ?? '',
    ogDescription: row.ogDescription ?? '',
    structuredData: row.structuredData
      ? JSON.stringify(row.structuredData, null, 2)
      : '',
    robotsIndex: row.robotsIndex ?? true,
    robotsFollow: row.robotsFollow ?? true,
    posted: formatDate(row.createdAt),
    updated: formatDate(row.updatedAt),
    _raw: row,
  };
}

export default mapBlogRow;
