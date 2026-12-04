/** @param {string|null|undefined} iso */
function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-PK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const TYPE_LABELS = {
  CONTACT: 'Contact',
  PROGRAM_APPLICATION: 'Program application',
};

const STATUS_TO_UI = {
  NEW: 'new',
  READ: 'read',
  ARCHIVED: 'archived',
};

const USER_TYPE_LABELS = {
  student: 'Student',
  hostel_owner: 'Hostel owner',
  hotel_owner: 'Hotel owner',
  college: 'College',
  university_staff: 'University staff',
  property_agent: 'Property agent',
  other: 'Other',
};

/**
 * @param {object|null} row
 */
export function mapSiteInquiryRow(row) {
  if (!row?.id) return null;

  const isContact = row.type === 'CONTACT';
  const summary = isContact
    ? row.subject || 'Contact inquiry'
    : row.programTitle || 'Program application';

  return {
    id: row.id,
    type: TYPE_LABELS[row.type] ?? row.type,
    typeRaw: row.type,
    status: STATUS_TO_UI[row.status] ?? row.status,
    statusRaw: row.status,
    name: row.name,
    email: row.email,
    phone: row.phone ?? '',
    summary,
    subject: row.subject ?? '',
    programTitle: row.programTitle ?? '',
    userType: USER_TYPE_LABELS[row.userType] ?? row.userType ?? '',
    submitted: formatDate(row.createdAt),
    createdAt: row.createdAt,
  };
}

/**
 * @param {object|null} row
 */
export function mapSiteInquiryDetail(row) {
  const base = mapSiteInquiryRow(row);
  if (!base) return null;
  return {
    ...base,
    message: row.message ?? '',
    updatedAt: formatDate(row.updatedAt),
  };
}

export default mapSiteInquiryRow;
