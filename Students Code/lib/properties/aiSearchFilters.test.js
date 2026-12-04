import { describe, it, expect } from 'vitest';
import {
  aiParseResultToFilters,
  isGenericAiKeyword,
  resolveAiKeyword,
} from './aiSearchFilters.js';

describe('aiSearchFilters', () => {
  it('drops generic keyword when structured filters exist', () => {
    const filters = aiParseResultToFilters({
      keyword: 'near campus',
      universityId: 3,
      university: 'FAST National University',
      maxRent: 15000,
      roomType: 'shared',
      facilities: ['WiFi'],
      fallback: false,
    });

    expect(filters.keyword).toBe('');
    expect(filters.universityId).toBe('3');
    expect(filters.budget).toEqual([3000, 15000]);
    expect(filters.roomType).toBe('shared');
    expect(filters.facilities).toEqual(['WiFi']);
  });

  it('keeps specific keyword text', () => {
    const filters = aiParseResultToFilters({
      keyword: 'quiet study-friendly',
      universityId: 3,
      fallback: false,
    });

    expect(filters.keyword).toBe('quiet study-friendly');
  });

  it('uses full prompt on API fallback', () => {
    const filters = aiParseResultToFilters(
      { keyword: 'near campus', fallback: true },
      'hostel near FAST under 15k',
    );

    expect(filters.keyword).toBe('hostel near FAST under 15k');
  });

  it('detects generic location keywords', () => {
    expect(isGenericAiKeyword('near campus')).toBe(true);
    expect(isGenericAiKeyword('close to university')).toBe(true);
    expect(isGenericAiKeyword('quiet and furnished')).toBe(false);
  });

  it('resolveAiKeyword returns empty for generic + structured', () => {
    expect(
      resolveAiKeyword(
        { keyword: 'near campus', universityId: 2, fallback: false },
        '',
      ),
    ).toBe('');
  });
});
