/**
 * Map API booking payloads ↔ landlord bookings UI shape.
 */

export const BOOKING_STATUS_LABELS = {
  INQUIRY_SENT: 'Inquiry sent',
  VIEWING_SCHEDULED: 'Viewing scheduled',
  VIEWING_COMPLETED: 'Viewing completed',
  BOOKED: 'Booked',
  CANCELLED: 'Cancelled',
};

/** UI filter key → API status */
export const UI_TO_BOOKING_STATUS = {
  inquiry: 'INQUIRY_SENT',
  scheduled: 'VIEWING_SCHEDULED',
  completed: 'VIEWING_COMPLETED',
  booked: 'BOOKED',
  cancelled: 'CANCELLED',
};

/**
 * @param {string|null|undefined} iso
 */
function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' });
}

/**
 * @param {string|null|undefined} iso
 */
function formatDateTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-PK', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * @param {object|null} booking
 */
export function mapBookingRow(booking) {
  if (!booking) return null;

  const studentName = booking.student?.fullName ?? 'Student';
  const propertyTitle = booking.property?.title ?? `Property #${booking.propertyId}`;
  const statusRaw = booking.status ?? 'INQUIRY_SENT';

  return {
    id: booking.id,
    propertyId: booking.propertyId,
    studentId: booking.studentId,
    student: studentName,
    property: propertyTitle,
    status: statusRaw.toLowerCase().replace(/_/g, '-'),
    statusRaw,
    statusLabel: BOOKING_STATUS_LABELS[statusRaw] ?? statusRaw,
    roomsBooked: booking.roomsBooked ?? null,
    roomsBookedLabel:
      booking.roomsBooked != null
        ? `${booking.roomsBooked} room${booking.roomsBooked === 1 ? '' : 's'}`
        : '—',
    propertyTotalRooms: booking.property?.totalRooms ?? null,
    propertyAvailableRooms: booking.property?.availableRooms ?? null,
    label: booking.label ?? '—',
    note: booking.note ?? '',
    scheduledAt: booking.scheduledAt,
    scheduledLabel: formatDateTime(booking.scheduledAt),
    date: formatDate(booking.createdAt),
    createdAt: booking.createdAt,
    updatedAt: booking.updatedAt,
    _raw: booking,
  };
}
