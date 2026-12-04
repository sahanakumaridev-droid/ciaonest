/** @param {string|null|undefined} iso */
function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' });
}

/** @param {string|null|undefined} iso */
function formatDateTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-PK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const STATUS_LABELS = {
  INQUIRY_SENT: 'Inquiry sent',
  VIEWING_SCHEDULED: 'Viewing scheduled',
  VIEWING_COMPLETED: 'Viewing completed',
  BOOKED: 'Booked',
  CANCELLED: 'Cancelled',
};

const STATUS_CLS = {
  INQUIRY_SENT: 'bg-amber-500/10 text-amber-600',
  VIEWING_SCHEDULED: 'bg-blue-500/10 text-blue-600',
  VIEWING_COMPLETED: 'bg-emerald-500/10 text-emerald-600',
  BOOKED: 'bg-emerald-500/10 text-emerald-700',
  CANCELLED: 'bg-[var(--muted)] text-[var(--muted-foreground)]',
};

/**
 * @param {object|null} booking
 */
export function mapBookingRow(booking) {
  if (!booking) return null;

  const property = booking.property ?? {};
  const student = booking.student ?? {};

  return {
    id: booking.id,
    studentName: student.fullName ?? '—',
    studentEmail: student.email ?? '',
    studentPhone: student.phone ?? '—',
    propertyTitle: property.title ?? '—',
    propertyId: booking.propertyId,
    city: property.city ?? '—',
    area: property.area ?? '',
    status: STATUS_LABELS[booking.status] ?? booking.status,
    statusRaw: booking.status,
    statusCls: STATUS_CLS[booking.status] ?? '',
    label: booking.label ?? '',
    note: booking.note ?? '',
    scheduledAt: formatDateTime(booking.scheduledAt),
    scheduledAtRaw: booking.scheduledAt,
    submitted: formatDate(booking.createdAt),
    landlordName:
      property.landlord?.fullName
      ?? property.landlord?.businessName
      ?? '—',
    _raw: booking,
  };
}

export default mapBookingRow;
