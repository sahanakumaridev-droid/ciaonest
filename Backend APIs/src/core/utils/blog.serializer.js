'use strict';

function serializeBlog(row) {
  if (!row) return null;

  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    content: row.content,
    coverImageUrl: row.coverImageUrl,
    category: row.category,
    tags: Array.isArray(row.tags) ? row.tags : [],
    status: row.status,
    isFeatured: Boolean(row.isFeatured),
    publishedAt: row.publishedAt,
    viewCount: row.viewCount,
    metaTitle: row.metaTitle,
    metaDescription: row.metaDescription,
    metaKeywords: row.metaKeywords,
    ogTitle: row.ogTitle,
    ogDescription: row.ogDescription,
    structuredData: row.structuredData ?? null,
    robotsIndex: row.robotsIndex,
    robotsFollow: row.robotsFollow,
    createdById: row.createdById,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

module.exports = { serializeBlog };
