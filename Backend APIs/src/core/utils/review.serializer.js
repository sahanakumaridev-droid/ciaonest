'use strict';

const { serializePropertySummary } = require('./property-summary.serializer');

function serializeReview(review) {
  if (!review) return null;

  return {
    id: review.id,
    propertyId: review.propertyId,
    studentId: review.studentId,
    status: review.status,
    overallRating: review.overallRating,
    cleanliness: review.cleanliness,
    security: review.security,
    internetQuality: review.internetQuality,
    facilities: review.facilities,
    location: review.location,
    valueForMoney: review.valueForMoney,
    body: review.body,
    landlordReply: review.landlordReply,
    landlordReplyAt: review.landlordReplyAt,
    flagged: review.flagged,
    flagReason: review.flagReason,
    moderatedAt: review.moderatedAt,
    createdAt: review.createdAt,
    updatedAt: review.updatedAt,
    media: (review.media ?? []).map((m) => ({
      id: m.id,
      type: m.type,
      url: m.url,
    })),
    property: review.property ? serializePropertySummary(review.property) : null,
    student: review.student
      ? {
          id: review.student.id,
          fullName: review.student.studentProfile?.fullName ?? null,
        }
      : null,
  };
}

module.exports = { serializeReview };
