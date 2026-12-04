'use strict';

const prisma = require('../../config/database');
const logger = require('../../config/logger');

/**
 * @param {{ userId: number, amount: number, dueDate: string }} params
 */
async function createLandlordLedgerDueReminderNotification({ userId, amount, dueDate }) {
  try {
    const formatted = Number(amount).toLocaleString('en-PK');
    await prisma.notification.create({
      data: {
        userId,
        title: 'Platform payment due soon',
        body: `Your CiaoNest platform payment of PKR ${formatted} is due on ${dueDate} (5 days remaining).`,
        href: '/ledger',
        channel: 'IN_APP',
        metadata: { type: 'ledger_due_reminder', dueDate, amount },
      },
    });
  } catch (error) {
    logger.error('createLandlordLedgerDueReminderNotification failed', {
      userId,
      error: error.message,
    });
    throw error;
  }
}

/**
 * Notify all active admins when a landlord submits ledger payment proof.
 * @param {{ proof: object, landlordName: string, amount: number }} params
 */
async function notifyAdminsLedgerPaymentProof({ proof, landlordName, amount }) {
  try {
    const admins = await prisma.user.findMany({
      where: { role: 'ADMIN', status: 'ACTIVE' },
      select: { id: true },
    });

    const formatted = Number(amount).toLocaleString('en-PK');
    const fileLabel = proof.fileName ? ` (${proof.fileName})` : '';

    await Promise.all(
      admins.map((admin) =>
        prisma.notification.create({
          data: {
            userId: admin.id,
            title: 'Ledger payment proof submitted',
            body: `${landlordName} uploaded payment proof for PKR ${formatted}${fileLabel}. Review and approve in the ledger.`,
            href: '/ledger',
            channel: 'IN_APP',
            metadata: {
              type: 'ledger_payment_proof',
              proofId: proof.id,
              ledgerId: proof.ledgerId,
              landlordId: proof.landlordId,
            },
          },
        }),
      ),
    );
  } catch (error) {
    logger.error('notifyAdminsLedgerPaymentProof failed', {
      proofId: proof?.id,
      error: error.message,
    });
    throw error;
  }
}

module.exports = {
  createLandlordLedgerDueReminderNotification,
  notifyAdminsLedgerPaymentProof,
};
