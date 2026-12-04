'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { toDateKey, startOfDay } = require('../src/core/helpers/admin-registration-series.helper');

describe('admin-registration-series.helper', () => {
  it('toDateKey returns YYYY-MM-DD in UTC slice', () => {
    const key = toDateKey(new Date('2026-06-04T15:30:00Z'));
    assert.match(key, /^\d{4}-\d{2}-\d{2}$/);
  });

  it('startOfDay zeroes time', () => {
    const d = startOfDay(new Date('2026-06-04T15:30:00'));
    assert.equal(d.getHours(), 0);
    assert.equal(d.getMinutes(), 0);
  });
});
