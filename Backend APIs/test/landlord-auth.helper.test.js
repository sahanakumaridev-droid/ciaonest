'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  normalizeCnicNumber,
  assertLandlordCanLogin,
} = require('../src/core/helpers/landlord-auth.helper');
const { ForbiddenError } = require('../src/core/traits/error.traits');

describe('landlord-auth.helper', () => {
  it('normalizes CNIC with dashes', () => {
    assert.equal(normalizeCnicNumber('12345-1234567-1'), '12345-1234567-1');
  });

  it('normalizes CNIC digits only', () => {
    assert.equal(normalizeCnicNumber('1234512345671'), '12345-1234567-1');
  });

  it('allows pending landlord login', () => {
    assert.doesNotThrow(() => assertLandlordCanLogin({
      role: 'LANDLORD',
      landlordProfile: { verificationStatus: 'PENDING' },
    }));
  });

  it('allows approved landlord login', () => {
    assert.doesNotThrow(() => assertLandlordCanLogin({
      role: 'LANDLORD',
      landlordProfile: { verificationStatus: 'APPROVED' },
    }));
  });

  it('allows rejected landlord login so they can resubmit', () => {
    assert.doesNotThrow(() => assertLandlordCanLogin({
      role: 'LANDLORD',
      landlordProfile: { verificationStatus: 'REJECTED' },
    }));
  });

  it('ignores non-landlord users', () => {
    assert.doesNotThrow(() => assertLandlordCanLogin({ role: 'STUDENT' }));
  });
});
