'use strict';

const prisma = require('../../config/database');

/**
 * Generate unique complaint reference e.g. CMP-2026-00042
 */
async function generateComplaintRefNo() {
  const year = new Date().getFullYear();
  const prefix = `CMP-${year}-`;

  const latest = await prisma.complaint.findFirst({
    where: { refNo: { startsWith: prefix } },
    orderBy: { id: 'desc' },
    select: { refNo: true },
  });

  let seq = 1;
  if (latest?.refNo) {
    const part = latest.refNo.slice(prefix.length);
    const n = parseInt(part, 10);
    if (!Number.isNaN(n)) seq = n + 1;
  }

  return `${prefix}${String(seq).padStart(5, '0')}`;
}

module.exports = { generateComplaintRefNo };
