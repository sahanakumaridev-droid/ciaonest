/** @param {string|null|undefined} iso */
function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' });
}

const STATUS_TO_UI = {
  PENDING: 'pending',
  UNDER_REVIEW: 'under-review',
  AWAITING_RESPONSE: 'awaiting',
  RESOLVED: 'resolved',
  REJECTED: 'rejected',
};

const UI_TO_STATUS = Object.fromEntries(
  Object.entries(STATUS_TO_UI).map(([api, ui]) => [ui, api]),
);

const TYPE_LABELS = {
  PROPERTY: 'Property',
  LANDLORD: 'Landlord',
  LISTING: 'Listing',
  PLATFORM: 'Platform',
  PAYMENT: 'Payment',
  SAFETY: 'Safety',
};

const PRIORITY_TO_UI = {
  HIGH: 'high',
  MEDIUM: 'medium',
  LOW: 'low',
};

/**
 * @param {object|null} complaint
 */
export function mapComplaintRow(complaint) {
  if (!complaint) return null;

  const landlord =
    complaint.property?.landlord?.fullName
    ?? complaint.property?.landlord?.businessName
    ?? '—';

  return {
    id: complaint.id,
    refNo: complaint.refNo,
    subject: complaint.subject,
    description: complaint.description,
    type: TYPE_LABELS[complaint.type] ?? complaint.type,
    typeRaw: complaint.type,
    complainant: complaint.complainant?.fullName ?? complaint.complainant?.email ?? '—',
    complainantEmail: complaint.complainant?.email ?? '',
    landlord,
    city: complaint.city ?? complaint.property?.city ?? '—',
    priority: PRIORITY_TO_UI[complaint.priority] ?? complaint.priority?.toLowerCase?.(),
    priorityRaw: complaint.priority,
    status: STATUS_TO_UI[complaint.status] ?? complaint.status?.toLowerCase?.(),
    statusRaw: complaint.status,
    responses: complaint.responseCount ?? complaint.responses?.length ?? 0,
    submitted: formatDate(complaint.createdAt),
    propertyId: complaint.propertyId,
    propertyTitle: complaint.property?.title ?? null,
    _raw: complaint,
  };
}

/**
 * @param {object|null} complaint
 */
export function mapComplaintDetail(complaint) {
  const row = mapComplaintRow(complaint);
  if (!row || !complaint) return null;

  const evidence = (complaint.evidence ?? []).map((e) => ({
    id: e.id,
    url: e.url,
    type: e.type,
  }));

  const responses = (complaint.responses ?? []).map((r) => ({
    id: r.id,
    body: r.body,
    isInternal: r.isInternal,
    authorName: r.author?.fullName ?? r.author?.role ?? 'Staff',
    authorRole: r.author?.role,
    createdAt: formatDate(r.createdAt),
  }));

  return {
    ...row,
    evidence,
    responses,
    resolvedAt: formatDate(complaint.resolvedAt),
  };
}

export { UI_TO_STATUS };

export default mapComplaintRow;
