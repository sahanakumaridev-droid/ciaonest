'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { deriveOccupancyStatus } = require('../src/core/helpers/occupancy.helper');

describe('deriveOccupancyStatus', () => {
  it('marks small property with 1 of 4 rooms left as almost full', () => {
    assert.equal(deriveOccupancyStatus(4, 1), 'ALMOST_FULL');
  });

  it('marks large property with 1 of 100 rooms left as available', () => {
    assert.equal(deriveOccupancyStatus(100, 1), 'AVAILABLE');
  });

  it('marks zero available as fully occupied', () => {
    assert.equal(deriveOccupancyStatus(100, 0), 'FULLY_OCCUPIED');
  });

  it('marks large property with few vacancies as almost full', () => {
    assert.equal(deriveOccupancyStatus(100, 5), 'ALMOST_FULL');
  });
});
