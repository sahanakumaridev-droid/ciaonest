/**
 * Map API complaint payloads ↔ landlord complaints UI shape.
 */

export const COMPLAINT_STATUS_LABELS = {
  PENDING: 'Pending',
  AWAITING_RESPONSE: 'Awaiting response',
  UNDER_REVIEW: 'Under review',
  RESOLVED: 'Resolved',
  REJECTED: 'Rejected',
};

export const COMPLAINT_STATUS_UI = {
  PENDING: 'pending',
  AWAITING_RESPONSE: 'awaiting',
  UNDER_REVIEW: 'under-review',
  RESOLVED: 'resolved',
  REJECTED: 'rejected',
};

/**
 * @param {string|null|undefined} iso
 */
function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' });
}

/**
 * @param {object|null} complaint
 */
export function mapComplaintRow(complaint) {
  if (!complaint) return null;

  const statusRaw = complaint.status ?? 'PENDING';

  return {
    id: complaint.id,
    refNo: complaint.refNo ?? `#${complaint.id}`,
    subject: complaint.subject ?? '',
    property: complaint.property?.title ?? '—',
    propertyId: complaint.propertyId,
    type: complaint.type ?? '',
    priority: complaint.priority ?? 'MEDIUM',
    status: COMPLAINT_STATUS_UI[statusRaw] ?? statusRaw.toLowerCase(),
    statusRaw,
    statusLabel: COMPLAINT_STATUS_LABELS[statusRaw] ?? statusRaw,
    responseCount: complaint.responseCount ?? 0,
    date: formatDate(complaint.createdAt),
    createdAt: complaint.createdAt,
    needsResponse: ['PENDING', 'AWAITING_RESPONSE'].includes(statusRaw),
    _raw: complaint,
  };
}

/**
 * @param {object|null} complaint
 */
export function mapComplaintDetail(complaint) {
  if (!complaint) return null;

  const row = mapComplaintRow(complaint);

  return {
    ...row,
    description: complaint.description ?? '',
    responses: (complaint.responses ?? []).map((r) => ({
      id: r.id,
      body: r.body,
      authorName: r.author?.fullName ?? 'User',
      authorRole: r.author?.role ?? '',
      createdAt: r.createdAt,
      date: formatDate(r.createdAt),
      isInternal: r.isInternal ?? false,
    })),
    evidence: complaint.evidence ?? [],
    complainant: complaint.complainant?.fullName ?? 'Complainant',
  };
}
