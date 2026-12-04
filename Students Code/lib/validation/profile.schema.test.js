import { describe, it, expect } from 'vitest';
import { studentProfileSchema } from './profile.schema.js';

describe('studentProfileSchema', () => {
  it('rejects budget max below min', () => {
    const result = studentProfileSchema.safeParse({
      fullName: 'Test User',
      genderPreference: 'all',
      budgetMin: 50000,
      budgetMax: 10000,
    });
    expect(result.success).toBe(false);
  });

  it('accepts valid profile', () => {
    const result = studentProfileSchema.safeParse({
      fullName: 'Test User',
      genderPreference: 'boys',
      budgetMin: 10000,
      budgetMax: 30000,
    });
    expect(result.success).toBe(true);
  });
});
