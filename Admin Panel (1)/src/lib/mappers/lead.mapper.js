const LEAD_STATUS_LABELS = {
  NEW: 'New',
  CONTACTED: 'Contacted',
  CLOSED: 'Closed',
};

const LEAD_CHANNEL_LABELS = {
  MESSAGE: 'Message',
  WHATSAPP: 'WhatsApp',
  PHONE: 'Phone',
  SAVE: 'Save',
  VIEW: 'View',
};

/** @param {string|null|undefined} iso */
function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' });
}

/**
 * @param {object|null} lead
 */
export function mapAdminLeadRow(lead) {
  if (!lead) return null;

  const student = lead.student;
  const property = lead.property;

  return {
    id: lead.id,
    studentId: lead.studentId,
    studentName: student?.fullName ?? lead.guestName ?? 'Guest',
    studentEmail: student?.email ?? lead.guestPhone ?? '—',
    guestPhone: lead.guestPhone ?? null,
    propertyTitle: property?.title ?? '—',
    propertyId: lead.propertyId,
    channel: LEAD_CHANNEL_LABELS[lead.channel] ?? lead.channel,
    channelRaw: lead.channel,
    status: LEAD_STATUS_LABELS[lead.status] ?? lead.status,
    statusRaw: lead.status,
    lastInquiry: formatDate(lead.updatedAt ?? lead.createdAt),
    createdAt: lead.createdAt,
    _raw: lead,
  };
}

export default mapAdminLeadRow;
