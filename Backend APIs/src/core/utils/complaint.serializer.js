'use strict';

const { serializePropertySummary } = require('./property-summary.serializer');

function serializeResponse(r) {
  return {
    id: r.id,
    complaintId: r.complaintId,
    authorId: r.authorId,
    body: r.body,
    isInternal: r.isInternal,
    createdAt: r.createdAt,
    author: r.author
      ? {
          id: r.author.id,
          role: r.author.role,
          fullName:
            r.author.studentProfile?.fullName
            ?? r.author.landlordProfile?.fullName
            ?? null,
        }
      : undefined,
  };
}

function serializeComplaint(complaint, options = {}) {
  if (!complaint) return null;

  const row = {
    id: complaint.id,
    refNo: complaint.refNo,
    propertyId: complaint.propertyId,
    complainantId: complaint.complainantId,
    landlordId: complaint.landlordId,
    subject: complaint.subject,
    description: complaint.description,
    type: complaint.type,
    status: complaint.status,
    priority: complaint.priority,
    city: complaint.city,
    resolvedAt: complaint.resolvedAt,
    createdAt: complaint.createdAt,
    updatedAt: complaint.updatedAt,
    property: complaint.property ? serializePropertySummary(complaint.property) : null,
    complainant: complaint.complainant
      ? {
          id: complaint.complainant.id,
          email: complaint.complainant.email,
          role: complaint.complainant.role,
          fullName:
            complaint.complainant.studentProfile?.fullName
            ?? complaint.complainant.landlordProfile?.fullName
            ?? null,
        }
      : null,
    evidence: (complaint.evidence ?? []).map((e) => ({
      id: e.id,
      type: e.type,
      url: e.url,
    })),
  };

  if (options.includeResponses) {
    row.responses = (complaint.responses ?? []).map(serializeResponse);
  } else {
    row.responseCount = complaint._count?.responses ?? complaint.responses?.length ?? 0;
  }

  return row;
}

module.exports = { serializeComplaint, serializeResponse };
