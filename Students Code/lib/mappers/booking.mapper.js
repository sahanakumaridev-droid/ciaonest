import { resolveMediaUrl } from '../mediaUrl.js';
import { formatDateTime12h } from '../formatDateTime.js';

export const BOOKING_STATUS_LABELS = {
  INQUIRY_SENT: 'Inquiry sent',
  VIEWING_SCHEDULED: 'Viewing scheduled',
  VIEWING_COMPLETED: 'Viewing completed',
  BOOKED: 'Booked',
  CANCELLED: 'Cancelled',
};

/** Statuses counted as "active" in dashboard nav badges */
export const ACTIVE_BOOKING_STATUSES = ['INQUIRY_SENT', 'VIEWING_SCHEDULED'];

/**
 * @param {string|null|undefined} iso
 */
export function formatBookingDateTime(iso) {
  return formatDateTime12h(iso);
}

/**
 * @param {object|null} booking — API serialized booking
 */
export function mapStudentBooking(booking) {
  if (!booking?.id) return null;

  const statusRaw = booking.status ?? 'INQUIRY_SENT';
  const property = booking.property;

  return {
    id: booking.id,
    propertyId: booking.propertyId,
    statusRaw,
    label: booking.label ?? BOOKING_STATUS_LABELS[statusRaw] ?? statusRaw,
    note: booking.note ?? '',
    scheduledAt: booking.scheduledAt,
    scheduledLabel: formatBookingDateTime(booking.scheduledAt),
    createdAt: booking.createdAt,
    canCancel: ACTIVE_BOOKING_STATUSES.includes(statusRaw),
    property: property
      ? {
          id: property.id,
          title: property.title,
          slug: property.slug,
          location: [property.area, property.city].filter(Boolean).join(', '),
          rent: Number(property.monthlyRent ?? 0),
          image:
            resolveMediaUrl(property.coverImageUrl) || '/properties/property1.png',
          landlordName: property.landlord?.fullName ?? 'Landlord',
        }
      : null,
    _raw: booking,
  };
}

export default mapStudentBooking;
