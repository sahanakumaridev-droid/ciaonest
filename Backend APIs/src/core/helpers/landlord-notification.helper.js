'use strict';

const prisma = require('../../config/database');
const logger = require('../../config/logger');

/**
 * Notify landlord to resubmit verification documents after admin review.
 * @param {{ userId: number, reason: string }} params
 */
async function createLandlordVerificationResubmitNotification({ userId, reason }) {
  try {
    const trimmedReason = String(reason ?? '').trim();
    await prisma.notification.create({
      data: {
        userId,
        title: 'Resubmit your information',
        body: trimmedReason
          ? `Admin has requested you to resubmit your verification documents. Reason: ${trimmedReason}`
          : 'Admin has requested you to resubmit your verification documents.',
        href: '/verification/documents',
        channel: 'IN_APP',
        metadata: { type: 'verification_resubmit' },
      },
    });
  } catch (error) {
    logger.error('createLandlordVerificationResubmitNotification failed', {
      userId,
      error: error.message,
    });
  }
}

module.exports = {
  createLandlordVerificationResubmitNotification,
};
