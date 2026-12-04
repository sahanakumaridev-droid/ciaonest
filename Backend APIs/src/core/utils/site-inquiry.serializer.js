'use strict';

/**
 * @param {import('@prisma/client').SiteInquiry} row
 */
function serializeSiteInquiry(row) {
  if (!row) return null;
  return {
    id: row.id,
    type: row.type,
    status: row.status,
    name: row.name,
    email: row.email,
    phone: row.phone,
    subject: row.subject,
    message: row.message,
    programTitle: row.programTitle,
    userType: row.userType,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

module.exports = { serializeSiteInquiry };
