/**
 * Map API lead payloads ↔ landlord leads UI shape.
 */

export const LEAD_CHANNEL_LABELS = {
  MESSAGE: 'Message',
  WHATSAPP: 'WhatsApp',
  PHONE: 'Phone',
  SAVE: 'Saved',
  VIEW: 'View',
};

export const LEAD_STATUS_LABELS = {
  NEW: 'New',
  CONTACTED: 'Contacted',
  CLOSED: 'Closed',
};

/** UI filter value → API status */
export const UI_TO_LEAD_STATUS = {
  new: 'NEW',
  contacted: 'CONTACTED',
  closed: 'CLOSED',
};

/** UI filter value → API channel */
export const UI_TO_LEAD_CHANNEL = {
  Message: 'MESSAGE',
  WhatsApp: 'WHATSAPP',
  Phone: 'PHONE',
  Saved: 'SAVE',
  View: 'VIEW',
};

/**
 * @param {string|null|undefined} iso
 */
function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' });
}

/**
 * @param {object|null} lead
 */
export function mapLeadRow(lead) {
  if (!lead) return null;

  const studentName = lead.student?.fullName ?? lead.guestName ?? 'Guest';
  const propertyTitle = lead.property?.title ?? `Property #${lead.propertyId}`;

  return {
    id: lead.id,
    propertyId: lead.propertyId,
    studentId: lead.studentId,
    student: studentName,
    property: propertyTitle,
    channel: LEAD_CHANNEL_LABELS[lead.channel] ?? lead.channel,
    channelRaw: lead.channel,
    status: (lead.status ?? 'NEW').toLowerCase(),
    statusRaw: lead.status ?? 'NEW',
    date: formatDate(lead.createdAt),
    createdAt: lead.createdAt,
    updatedAt: lead.updatedAt,
    _raw: lead,
  };
}
