import { describe, it, expect } from 'vitest';
import { mapReferralStats } from './referral.mapper.js';

describe('mapReferralStats', () => {
  it('maps referral points from API', () => {
    const stats = mapReferralStats({
      referralCode: 'ABC',
      referralPoints: 500,
      invitesSent: 2,
      signups: 1,
      totalPointsEarned: 250,
      referrals: [],
    });
    expect(stats.referralCode).toBe('ABC');
    expect(stats.points).toBe(500);
    expect(stats.totalPointsEarned).toBe(250);
  });
});
