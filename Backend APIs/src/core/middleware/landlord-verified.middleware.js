'use strict';

const prisma = require('../../config/database');
const { ForbiddenError } = require('../traits/error.traits');

/**
 * Block landlord write actions until admin has approved verification.
 * Must run after authenticate + authorize('LANDLORD').
 */
async function requireVerifiedLandlord(req, _res, next) {
  try {
    if (req.userRole !== 'LANDLORD') {
      return next();
    }

    const profile = await prisma.landlordProfile.findUnique({
      where: { userId: req.userId },
      select: { verificationStatus: true },
    });

    if (!profile || profile.verificationStatus !== 'APPROVED') {
      throw new ForbiddenError(
        'Your account is not verified yet. Please wait until admin approves your request.',
      );
    }

    next();
  } catch (err) {
    next(err);
  }
}

module.exports = requireVerifiedLandlord;
