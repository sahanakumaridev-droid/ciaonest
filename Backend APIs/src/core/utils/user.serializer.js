'use strict';

const { serializeLandlordProfile } = require('./landlord.serializer');

/**
 * Safe user object for API responses (no passwordHash).
 * @param {object} user - Prisma user with optional profiles
 */
function serializeUser(user) {
  if (!user) return null;

  const { passwordHash: _pw, refreshTokens: _rt, ...safe } = user;

  return {
    id: safe.id,
    email: safe.email,
    role: safe.role,
    status: safe.status,
    emailVerified: safe.emailVerified,
    displayName: safe.displayName ?? null,
    notificationPrefs: safe.notificationPrefs ?? null,
    lastLoginAt: safe.lastLoginAt,
    createdAt: safe.createdAt,
    updatedAt: safe.updatedAt,
    studentProfile: safe.studentProfile ?? null,
    landlordProfile: safe.landlordProfile
      ? serializeLandlordProfile(safe.landlordProfile)
      : null,
  };
}

module.exports = { serializeUser };
