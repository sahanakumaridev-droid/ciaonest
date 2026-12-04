'use strict';

const { ForbiddenError, BadRequestError } = require('../traits/error.traits');

const CNIC_PATTERN = /^\d{5}-?\d{7}-?\d$/;

/**
 * Normalize Pakistani CNIC to XXXXX-XXXXXXX-X.
 * @param {string} value
 */
function normalizeCnicNumber(value) {
  const raw = String(value ?? '').trim();
  const digits = raw.replace(/\D/g, '');
  if (digits.length !== 13) {
    throw new BadRequestError('CNIC must be 13 digits (format: 12345-1234567-1)');
  }
  const normalized = `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
  if (!CNIC_PATTERN.test(normalized)) {
    throw new BadRequestError('Invalid CNIC format');
  }
  return normalized;
}

/**
 * Block login/refresh for landlords pending or rejected verification.
 * @param {object} user — must include role and landlordProfile when LANDLORD
 */
function assertLandlordCanLogin(user) {
  if (!user || user.role !== 'LANDLORD') return;

  const status = user.landlordProfile?.verificationStatus ?? 'PENDING';

  if (status === 'APPROVED' || status === 'PENDING' || status === 'REJECTED') return;

  if (status === 'SUSPENDED') {
    throw new ForbiddenError('Your landlord account has been suspended.');
  }

  throw new ForbiddenError('Your landlord account cannot be accessed at this time.');
}

module.exports = {
  normalizeCnicNumber,
  assertLandlordCanLogin,
  CNIC_PATTERN,
};
