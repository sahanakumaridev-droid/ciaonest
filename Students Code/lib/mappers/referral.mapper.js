/**
 * @param {object|null} api — GET /referrals/me
 */
export function mapReferralStats(api) {
  if (!api) {
    return {
      referralCode: null,
      points: 0,
      invitesSent: 0,
      signups: 0,
      completedBookings: 0,
      totalPointsEarned: 0,
      referrals: [],
    };
  }

  return {
    referralCode: api.referralCode ?? null,
    points: Number(api.referralPoints ?? 0),
    invitesSent: api.invitesSent ?? 0,
    signups: api.signups ?? 0,
    completedBookings: api.completedBookings ?? 0,
    totalPointsEarned: Number(api.totalPointsEarned ?? 0),
    referrals: (api.referrals ?? []).map(mapReferralRow),
  };
}

/**
 * @param {object|null} row
 */
export function mapReferralRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    referredEmail: row.referredEmail,
    signupCompleted: Boolean(row.signupCompleted),
    bookingCompleted: Boolean(row.bookingCompleted),
    creditPoints: Number(row.creditPoints ?? 0),
    createdAt: row.createdAt,
    referredName: row.referredUser?.fullName ?? null,
  };
}

export default mapReferralStats;
