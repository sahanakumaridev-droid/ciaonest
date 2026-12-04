'use strict';

const { isLandlordProfileComplete } = require('../helpers/landlord-profile.helper');

/**
 * @param {object|null} profile
 */
function serializeLandlordProfile(profile) {
  if (!profile) return null;

  return {
    id: profile.id,
    userId: profile.userId,
    fullName: profile.fullName,
    phone: profile.phone,
    businessName: profile.businessName,
    avatarUrl: profile.avatarUrl,
    city: profile.city,
    address: profile.address,
    cnicNumber: profile.cnicNumber,
    cnicFrontUrl: profile.cnicFrontUrl,
    cnicBackUrl: profile.cnicBackUrl,
    ownershipProofUrl: profile.ownershipProofUrl,
    cnicStatus: profile.cnicStatus,
    verificationStatus: profile.verificationStatus,
    verifiedAt: profile.verifiedAt,
    rejectionReason: profile.rejectionReason,
    profileComplete: isLandlordProfileComplete(profile),
    notificationPrefs: profile.notificationPrefs ?? null,
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
    user: profile.user
      ? {
          id: profile.user.id,
          email: profile.user.email,
          status: profile.user.status,
          emailVerified: profile.user.emailVerified,
          createdAt: profile.user.createdAt,
        }
      : undefined,
    _count: profile._count ?? undefined,
  };
}

module.exports = { serializeLandlordProfile };
