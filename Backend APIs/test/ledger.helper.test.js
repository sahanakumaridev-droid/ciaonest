'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { computeLedgerStatus, advanceDueDate } = require('../src/core/helpers/ledger.helper');

describe('ledger.helper', () => {
  it('computeLedgerStatus returns PAID when latest payment covers current period', () => {
    const nextDueDate = new Date('2026-07-15');
    const latestPayment = { periodDueDate: new Date('2026-06-15') };
    const today = new Date('2026-06-20');
    const original = Date;
    global.Date = class extends original {
      constructor(...args) {
        if (args.length === 0) return today;
        return new original(...args);
      }
      static now() {
        return today.getTime();
      }
    };
    try {
      const result = computeLedgerStatus(nextDueDate, latestPayment);
      assert.equal(result.status, 'PAID');
    } finally {
      global.Date = original;
    }
  });

  it('advanceDueDate moves due date forward one month', () => {
    const next = advanceDueDate(new Date('2026-06-15'));
    assert.equal(next.getMonth(), 6);
    assert.equal(next.getDate(), 15);
    const august = advanceDueDate(new Date('2026-07-15'));
    assert.equal(august.getMonth(), 7);
  });
});
