'use strict';

const propertyRepo = require('../../repositories/property.repository');
const { NotFoundError, ForbiddenError, BadRequestError } = require('../traits/error.traits');

/**
 * Load an active listing for student-facing actions.
 * @param {number} propertyId
 */
async function requireActiveProperty(propertyId) {
  const property = await propertyRepo.findByIdDetailed(propertyId, {
    where: { status: 'ACTIVE' },
  });
  if (!property) throw new NotFoundError('Property', propertyId);
  return property;
}

/**
 * Ensure user can access a property (landlord owns it, or admin).
 * @param {object} property
 * @param {{ userId: number, userRole: string }} auth
 */
function assertLandlordOrAdminOnProperty(property, auth) {
  if (auth.userRole === 'ADMIN') return;
  if (auth.userRole === 'LANDLORD' && property.landlordId === auth.userId) return;
  throw new ForbiddenError('You do not have access to this property');
}

/**
 * @param {object} booking
 * @param {{ userId: number, userRole: string }} auth
 */
function assertBookingAccess(booking, auth) {
  if (auth.userRole === 'ADMIN') return;
  if (auth.userRole === 'STUDENT' && booking.studentId === auth.userId) return;
  if (auth.userRole === 'LANDLORD' && booking.property?.landlordId === auth.userId) return;
  throw new ForbiddenError('You do not have access to this booking');
}

/**
 * @param {object} lead
 * @param {{ userId: number, userRole: string }} auth
 */
function assertLeadAccess(lead, auth) {
  if (auth.userRole === 'ADMIN') return;
  if (auth.userRole === 'LANDLORD' && lead.property?.landlordId === auth.userId) return;
  throw new ForbiddenError('You do not have access to this lead');
}

/**
 * @param {number} threadId
 * @param {number} userId
 * @param {object|null} participant
 */
function assertThreadParticipant(participant) {
  if (!participant) throw new ForbiddenError('You are not a participant in this thread');
}

/**
 * @param {object} review
 * @param {{ userId: number, userRole: string }} auth
 */
function assertReviewAccess(review, auth) {
  if (auth.userRole === 'ADMIN') return;
  if (auth.userRole === 'STUDENT' && review.studentId === auth.userId) return;
  if (auth.userRole === 'LANDLORD' && review.property?.landlordId === auth.userId) return;
  if (review.status === 'APPROVED') return;
  throw new ForbiddenError('You do not have access to this review');
}

/**
 * @param {object} complaint
 * @param {{ userId: number, userRole: string }} auth
 * @param {boolean} [allowInternalResponses]
 */
function assertComplaintAccess(complaint, auth, allowInternalResponses = false) {
  if (auth.userRole === 'ADMIN') return;
  if (complaint.complainantId === auth.userId) return;
  if (auth.userRole === 'LANDLORD' && complaint.landlordId === auth.userId) return;
  throw new ForbiddenError('You do not have access to this complaint');
}

module.exports = {
  requireActiveProperty,
  assertLandlordOrAdminOnProperty,
  assertBookingAccess,
  assertLeadAccess,
  assertThreadParticipant,
  assertReviewAccess,
  assertComplaintAccess,
};
