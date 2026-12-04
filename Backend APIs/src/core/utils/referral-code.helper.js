'use strict';

const prisma = require('../../config/database');

/**
 * Generate a unique student referral code.
 */
async function generateUniqueReferralCode() {
  for (let i = 0; i < 10; i += 1) {
    const code = `CN-${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
    const exists = await prisma.studentProfile.findUnique({ where: { referralCode: code } });
    if (!exists) return code;
  }
  throw new Error('Failed to generate referral code');
}

module.exports = { generateUniqueReferralCode };
