import { describe, it, expect } from 'vitest';
import { cityNamesToFilterOptions, FALLBACK_CITY_NAMES } from './cityOptions.js';

describe('cityOptions', () => {
  it('maps city names to filter options', () => {
    const options = cityNamesToFilterOptions(['Lahore', 'Karachi']);
    expect(options).toEqual([
      { label: 'Lahore', value: 'Lahore' },
      { label: 'Karachi', value: 'Karachi' },
    ]);
  });

  it('exposes fallback cities', () => {
    expect(FALLBACK_CITY_NAMES.length).toBeGreaterThan(0);
    expect(FALLBACK_CITY_NAMES).toContain('Islamabad');
  });
});
