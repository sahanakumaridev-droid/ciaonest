import { describe, it, expect } from 'vitest';
import { buildPropertiesListParams } from './propertiesListParams.js';

describe('buildPropertiesListParams', () => {
  it('passes search and city to API params', () => {
    const params = buildPropertiesListParams(
      { status: 'PENDING' },
      { city: 'Lahore' },
      '  hostel ',
    );
    expect(params.status).toBe('PENDING');
    expect(params.city).toBe('Lahore');
    expect(params.search).toBe('hostel');
  });

  it('maps featured UI filter to API flags', () => {
    const params = buildPropertiesListParams({}, { status: 'featured' }, '');
    expect(params.isFeatured).toBe('true');
    expect(params.status).toBe('ACTIVE');
  });
});
