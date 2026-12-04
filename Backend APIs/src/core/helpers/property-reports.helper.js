'use strict';

const REPORT_ESCALATION_THRESHOLD = 3;

/**
 * @param {unknown} raw
 * @returns {Array<{ studentId: number, reason: string, reportedAt: string }>}
 */
function parsePendingReports(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item) => item && typeof item === 'object')
    .map((item) => ({
      studentId: Number(item.studentId),
      reason: String(item.reason ?? '').trim(),
      reportedAt: item.reportedAt ?? new Date().toISOString(),
    }))
    .filter((item) => Number.isFinite(item.studentId) && item.studentId > 0 && item.reason);
}

/**
 * @param {Array<{ studentId: number, reason: string, reportedAt: string }>} pending
 * @param {number} studentId
 * @param {string} reason
 */
function appendPendingReport(pending, studentId, reason) {
  if (pending.some((r) => r.studentId === studentId)) {
    return { duplicate: true, pending };
  }
  return {
    duplicate: false,
    pending: [
      ...pending,
      { studentId, reason, reportedAt: new Date().toISOString() },
    ],
  };
}

/**
 * @param {string[]} reasons
 */
function buildReportSummary(reasons) {
  const unique = [...new Set(reasons.map((r) => r.trim()).filter(Boolean))];
  if (!unique.length) return 'Listing reported by multiple students';
  if (unique.length === 1) return unique[0];
  return unique.slice(0, 3).join(' | ');
}

module.exports = {
  REPORT_ESCALATION_THRESHOLD,
  parsePendingReports,
  appendPendingReport,
  buildReportSummary,
};
