import { describe, it, expect } from 'vitest';
import { mapRegistrationSeries, mapAdminDashboardOverview } from './dashboard.mapper.js';

describe('dashboard.mapper', () => {
  it('maps registration series with chart labels', () => {
    const rows = mapRegistrationSeries([
      { date: '2026-06-01', students: 2, landlords: 1, total: 3 },
      { date: '2026-06-02', students: 0, landlords: 0, total: 0 },
    ]);
    expect(rows).toHaveLength(2);
    expect(rows[0].students).toBe(2);
    expect(rows[0].date).toMatch(/Jun/);
  });

  it('includes registrationSeriesData in overview', () => {
    const mapped = mapAdminDashboardOverview({
      users: { students: 1, studentsPending: 0, landlords: 1, landlordsPendingVerification: 0 },
      properties: { total: 0, pending: 0, active: 0, rejected: 0, archived: 0, reported: 0 },
      complaints: { open: 0, pending: 0, underReview: 0, awaiting: 0, resolved: 0, rejected: 0 },
      engagement: { leadsNew: 0, leadsTotal: 0, reviewsFlagged: 0, reviewsTotal: 0, bookingsOpen: 0 },
      platform: { jobsActive: 0, couponsActive: 0, jobApplicationsNew: 0 },
      analytics: {
        registrationSeries: [{ date: '2026-06-03', students: 1, landlords: 0, total: 1 }],
      },
    });
    expect(mapped.registrationSeriesData).toHaveLength(1);
  });
});
