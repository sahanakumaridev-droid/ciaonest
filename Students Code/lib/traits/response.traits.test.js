import { describe, it, expect } from 'vitest';
import ResponseTraits from './response.traits.js';

describe('ResponseTraits.unwrap', () => {
  it('returns data from success envelope', () => {
    const data = ResponseTraits.unwrap({
      success: true,
      data: { id: 1, email: 'student@ciaonest.com' },
    });
    expect(data.email).toBe('student@ciaonest.com');
  });

  it('throws on failed envelope', () => {
    expect(() =>
      ResponseTraits.unwrap({
        success: false,
        error: { message: 'Invalid credentials', code: 'UNAUTHORIZED' },
      }),
    ).toThrow('Invalid credentials');
  });
});
