import { describe, it, expect } from 'vitest';
import {
  buildPropertiesSearchParams,
  applyClientPropertyFilters,
} from './buildPropertiesSearchParams.js';
import { DEFAULT_BUDGET } from './searchConstants.js';

describe('buildPropertiesSearchParams', () => {
  it('maps filters to API query', () => {
    const params = buildPropertiesSearchParams({
      keyword: 'hostel',
      city: 'Lahore',
      area: 'Gulberg',
      universityId: '12',
      roomType: 'hostel',
      gender: 'boys',
      budget: [5000, 25000],
      sort: 'price-asc',
      facilities: [],
      verifiedOnly: false,
    });
    expect(params.search).toBe('hostel');
    expect(params.city).toBe('Lahore');
    expect(params.universityId).toBe(12);
    expect(params.propertyType).toBe('HOSTEL');
    expect(params.genderType).toBe('MALE');
    expect(params.minRent).toBe(5000);
    expect(params.sortBy).toBe('monthlyRent');
    expect(params.sortOrder).toBe('asc');
  });

  it('omits budget when default range', () => {
    const params = buildPropertiesSearchParams({
      keyword: '',
      budget: [...DEFAULT_BUDGET],
      roomType: 'all',
      gender: 'all',
      sort: 'recommended',
    });
    expect(params.minRent).toBeUndefined();
  });
});

describe('applyClientPropertyFilters', () => {
  it('filters verified and facilities', () => {
    const rows = applyClientPropertyFilters(
      [
        {
          id: 1,
          verified: true,
          featured: false,
          rating: 4,
          _raw: { amenities: ['WIFI'] },
        },
        {
          id: 2,
          verified: false,
          featured: false,
          rating: 5,
          _raw: { amenities: [] },
        },
      ],
      { verifiedOnly: true, facilities: ['WiFi'], sort: 'recommended' },
    );
    expect(rows).toHaveLength(1);
    expect(rows[0].id).toBe(1);
  });
});
