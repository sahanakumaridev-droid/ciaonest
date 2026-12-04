'use strict';

/**
 * @param {string} name
 */
function initialsFromName(name) {
  const parts = String(name ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

/**
 * @param {object} row
 */
function serializeHomeTestimonial(row) {
  return {
    id: row.id,
    name: row.name,
    universityLabel: row.universityLabel,
    body: row.body,
    rating: row.rating,
    avatarInitials: row.avatarInitials ?? initialsFromName(row.name),
    avatarUrl: row.avatarUrl ?? null,
    isActive: row.isActive,
    sortOrder: row.sortOrder ?? 0,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

module.exports = { serializeHomeTestimonial, initialsFromName };
