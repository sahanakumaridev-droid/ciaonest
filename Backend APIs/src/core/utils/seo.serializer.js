'use strict';

function serializeSeoPage(row) {
  if (!row) return null;

  return {
    id: row.id,
    pagePath: row.pagePath,
    metaTitle: row.metaTitle,
    metaDescription: row.metaDescription,
    metaKeywords: row.metaKeywords,
    canonicalUrl: row.canonicalUrl,
    ogTitle: row.ogTitle,
    ogDescription: row.ogDescription,
    ogImage: row.ogImage,
    ogType: row.ogType,
    twitterCard: row.twitterCard,
    twitterTitle: row.twitterTitle,
    twitterDescription: row.twitterDescription,
    twitterImage: row.twitterImage,
    schemaType: row.schemaType,
    structuredData: row.structuredData ?? null,
    breadcrumbJson: row.breadcrumbJson ?? null,
    robotsIndex: row.robotsIndex,
    robotsFollow: row.robotsFollow,
    robotsNoArchive: row.robotsNoArchive,
    robotsNoSnippet: row.robotsNoSnippet,
    robotsMaxSnippet: row.robotsMaxSnippet,
    robotsMaxImagePreview: row.robotsMaxImagePreview,
    robotsMaxVideoPreview: row.robotsMaxVideoPreview,
    isActive: row.isActive,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

module.exports = { serializeSeoPage };
