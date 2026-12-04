'use strict';

const { serializePropertySummary } = require('./property-summary.serializer');

/**
 * @param {object|null} lead
 * @param {{ includeContact?: boolean }} [options]
 */
function serializeLead(lead, options = {}) {
  if (!lead) return null;

  const includeContact = Boolean(options.includeContact);
  const student = lead.student
    ? {
        id: lead.student.id,
        fullName: lead.student.studentProfile?.fullName ?? null,
        ...(includeContact
          ? {
              email: lead.student.email ?? null,
              phone: lead.student.studentProfile?.phone ?? null,
            }
          : {}),
      }
    : null;

  return {
    id: lead.id,
    propertyId: lead.propertyId,
    studentId: lead.studentId,
    channel: lead.channel,
    status: lead.status,
    guestName: lead.guestName,
    ...(includeContact ? { guestPhone: lead.guestPhone ?? null } : {}),
    createdAt: lead.createdAt,
    updatedAt: lead.updatedAt,
    property: lead.property ? serializePropertySummary(lead.property) : null,
    student,
  };
}

module.exports = { serializeLead };
