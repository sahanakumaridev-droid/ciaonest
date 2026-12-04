'use strict';

/**
 * @param {object|null} profile
 * @param {{ savedCount?: number, leadCount?: number }} [stats]
 */
function serializeStudentProfile(profile, stats = {}) {
  if (!profile) return null;

  const savedCount = stats.savedCount ?? profile._stats?.savedCount ?? 0;
  const leadCount = stats.leadCount ?? profile._stats?.leadCount ?? 0;

  return {
    id: profile.id,
    userId: profile.userId,
    fullName: profile.fullName,
    phone: profile.phone,
    avatarUrl: profile.avatarUrl,
    universityId: profile.universityId,
    program: profile.program,
    yearOfStudy: profile.yearOfStudy,
    city: profile.city,
    preferredAreas: profile.preferredAreas ?? [],
    budgetMin: profile.budgetMin,
    budgetMax: profile.budgetMax,
    genderPreference: profile.genderPreference,
    referralCode: profile.referralCode,
    referralPoints: profile.referralPoints ?? 0,
    notificationPrefs: profile.notificationPrefs ?? null,
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
    university: profile.university ?? null,
    user: profile.user
      ? {
          id: profile.user.id,
          email: profile.user.email,
          status: profile.user.status,
          emailVerified: profile.user.emailVerified,
          createdAt: profile.user.createdAt,
        }
      : undefined,
    stats: {
      savedCount,
      leadCount,
    },
  };
}

module.exports = { serializeStudentProfile };
