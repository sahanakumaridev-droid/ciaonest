'use strict';

const { serializePropertySummary } = require('./property-summary.serializer');

/**
 * @param {object|null} booking
 * @param {{ includeContact?: boolean }} [options]
 */
function serializeBooking(booking, options = {}) {
  if (!booking) return null;

  const includeContact = Boolean(options.includeContact);
  const student = booking.student
    ? {
        id: booking.student.id,
        fullName: booking.student.studentProfile?.fullName ?? null,
        ...(includeContact
          ? {
              email: booking.student.email ?? null,
              phone: booking.student.studentProfile?.phone ?? null,
            }
          : {}),
      }
    : null;

  return {
    id: booking.id,
    studentId: booking.studentId,
    propertyId: booking.propertyId,
    status: booking.status,
    label: booking.label,
    roomsBooked: booking.roomsBooked,
    scheduledAt: booking.scheduledAt,
    note: booking.note,
    createdAt: booking.createdAt,
    updatedAt: booking.updatedAt,
    property: booking.property ? serializePropertySummary(booking.property) : null,
    student,
  };
}

module.exports = { serializeBooking };
