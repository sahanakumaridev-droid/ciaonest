'use strict';

function serializeReferral(referral) {
  if (!referral) return null;

  return {
    id: referral.id,
    referrerId: referral.referrerId,
    referredUserId: referral.referredUserId,
    referredEmail: referral.referredEmail,
    code: referral.code,
    signupCompleted: referral.signupCompleted,
    bookingCompleted: referral.bookingCompleted,
    creditPoints: referral.creditPoints ?? 0,
    createdAt: referral.createdAt,
    referredUser: referral.referredUser
      ? {
          id: referral.referredUser.id,
          email: referral.referredUser.email,
          fullName: referral.referredUser.studentProfile?.fullName ?? null,
        }
      : null,
    referrer: referral.referrer
      ? {
          id: referral.referrer.id,
          email: referral.referrer.email,
          fullName: referral.referrer.studentProfile?.fullName ?? null,
          referralCode: referral.referrer.studentProfile?.referralCode ?? null,
        }
      : null,
  };
}

function serializeReferralStats(profile, referrals) {
  const list = referrals ?? [];
  return {
    referralCode: profile?.referralCode ?? null,
    referralPoints: profile?.referralPoints ?? 0,
    invitesSent: list.length,
    signups: list.filter((r) => r.signupCompleted).length,
    completedBookings: list.filter((r) => r.bookingCompleted).length,
    totalPointsEarned: list.reduce((sum, r) => sum + (r.creditPoints ?? 0), 0),
    referrals: list.map(serializeReferral),
  };
}

module.exports = { serializeReferral, serializeReferralStats };
