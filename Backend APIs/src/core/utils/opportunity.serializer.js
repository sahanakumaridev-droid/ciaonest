'use strict';

function serializeOpportunity(row, options = {}) {
  if (!row) return null;

  const out = {
    id: row.id,
    title: row.title,
    category: row.category,
    summary: row.summary,
    description: row.description,
    provider: row.provider,
    externalUrl: row.externalUrl,
    attachmentUrl: row.attachmentUrl,
    coverImageUrl: row.coverImageUrl,
    tags: Array.isArray(row.tags) ? row.tags : [],
    status: row.status,
    isPinned: row.isPinned,
    startsAt: row.startsAt,
    expiresAt: row.expiresAt,
    universityId: row.universityId,
    city: row.city,
    viewCount: row.viewCount,
    clickCount: row.clickCount,
    downloadCount: row.downloadCount,
    sortOrder: row.sortOrder,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    university: row.university ?? null,
  };

  if (options.includeSaved) {
    out.saved = Boolean(row.saves?.length);
  }

  if (options.includeStats && options.userRole === 'ADMIN') {
    out.saveCount = row._count?.saves ?? 0;
  }

  return out;
}

function serializeOpportunitySubmission(sub) {
  if (!sub) return null;

  return {
    id: sub.id,
    studentId: sub.studentId,
    title: sub.title,
    category: sub.category,
    summary: sub.summary,
    description: sub.description,
    externalUrl: sub.externalUrl,
    status: sub.status,
    adminNote: sub.adminNote,
    opportunityId: sub.opportunityId,
    reviewedById: sub.reviewedById,
    reviewedAt: sub.reviewedAt,
    createdAt: sub.createdAt,
    updatedAt: sub.updatedAt,
    student: sub.student
      ? {
          id: sub.student.id,
          email: sub.student.email,
          fullName: sub.student.studentProfile?.fullName ?? null,
        }
      : null,
    opportunity: sub.opportunity ? serializeOpportunity(sub.opportunity) : null,
  };
}

module.exports = { serializeOpportunity, serializeOpportunitySubmission };
