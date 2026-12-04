'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  normalizeParsedFilters,
  buildFallbackFilters,
  normalizeFacilities,
} = require('../src/modules/search/search.normalize');

const context = {
  cities: [{ name: 'Lahore' }, { name: 'Islamabad' }],
  areas: [
    { name: 'Gulberg', city: { name: 'Lahore' } },
    { name: 'H-11', city: { name: 'Islamabad' } },
  ],
  universities: [
    { id: 1, name: 'FAST - National University of Computer & Emerging Sciences', shortName: 'FAST' },
    { id: 2, name: 'COMSATS University Islamabad', shortName: 'COMSATS' },
  ],
};

describe('search.normalize', () => {
  it('maps Gemini output to known reference data', () => {
    const result = normalizeParsedFilters(
      {
        keyword: 'near campus',
        city: 'lahore',
        area: 'gulberg',
        universityName: 'FAST',
        minRent: 10000,
        maxRent: 18000,
        roomType: 'shared',
        gender: 'boys',
        facilities: ['wifi', 'mess'],
        verifiedOnly: true,
      },
      context,
    );

    assert.equal(result.city, 'Lahore');
    assert.equal(result.area, 'Gulberg');
    assert.equal(result.universityId, 1);
    assert.equal(result.minRent, 10000);
    assert.equal(result.maxRent, 18000);
    assert.equal(result.roomType, 'shared');
    assert.equal(result.gender, 'boys');
    assert.deepEqual(result.facilities, ['WiFi', 'Mess']);
    assert.equal(result.verifiedOnly, true);
    assert.equal(result.fallback, false);
  });

  it('builds keyword-only fallback', () => {
    const result = buildFallbackFilters('  hostel in lahore  ');
    assert.equal(result.keyword, 'hostel in lahore');
    assert.equal(result.fallback, true);
    assert.deepEqual(result.facilities, []);
  });

  it('normalizes facility aliases', () => {
    assert.deepEqual(normalizeFacilities(['Wi-Fi', 'food', 'AC']), ['WiFi', 'Mess', 'AC']);
  });
});
