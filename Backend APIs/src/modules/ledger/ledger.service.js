'use strict';

const prisma = require('../../config/database');
const {
  NotFoundError,
  BadRequestError,
  ConflictError,
  ForbiddenError,
} = require('../../core/traits/error.traits');
const { advanceDueDate, computeLedgerStatus, startOfDay } = require('../../core/helpers/ledger.helper');
const { serializeLedger, serializeLedgerPayment, serializeLedgerPaymentProof } = require('../../core/utils/ledger.serializer');
const { getLedgerBankDetails } = require('../../core/helpers/bank-details.helper');
const { buildLedgerProofUrl } = require('../../uploads/ledger-proof.multer');
const logger = require('../../config/logger');

const LEDGER_INCLUDE = {
  landlord: {
    include: { landlordProfile: true },
  },
  payments: {
    orderBy: { paidAt: 'desc' },
    take: 1,
    include: {
      recordedBy: {
        select: { id: true, email: true, displayName: true },
      },
    },
  },
};

const LEDGER_LIST_INCLUDE = {
  ...LEDGER_INCLUDE,
  paymentProofs: {
    where: { status: 'PENDING' },
    orderBy: { submittedAt: 'desc' },
    take: 1,
  },
};

const PAYMENT_INCLUDE = {
  recordedBy: {
    select: { id: true, email: true, displayName: true },
  },
};

const LedgerService = {
  async _getLatestPayment(ledgerId) {
    return prisma.landlordLedgerPayment.findFirst({
      where: { ledgerId },
      orderBy: { paidAt: 'desc' },
    });
  },

  async _assertVerifiedLandlord(landlordId) {
    const user = await prisma.user.findUnique({
      where: { id: landlordId },
      include: { landlordProfile: true },
    });

    if (!user || user.role !== 'LANDLORD') {
      throw new BadRequestError('User is not a landlord');
    }

    if (user.landlordProfile?.verificationStatus !== 'APPROVED') {
      throw new BadRequestError('Only verified landlords can be added to the ledger');
    }

    return user;
  },

  async list(filters = {}) {
    const rows = await prisma.landlordLedger.findMany({
      where: {
        ...(filters.isActive !== undefined ? { isActive: filters.isActive } : { isActive: true }),
      },
      include: LEDGER_LIST_INCLUDE,
      orderBy: { nextDueDate: 'asc' },
    });

    let items = rows.map((row) => serializeLedger(row));

    if (filters.search?.trim()) {
      const q = filters.search.trim().toLowerCase();
      items = items.filter((item) => {
        const name = item.landlord?.fullName?.toLowerCase() ?? '';
        const business = item.landlord?.businessName?.toLowerCase() ?? '';
        const email = item.landlord?.email?.toLowerCase() ?? '';
        return name.includes(q) || business.includes(q) || email.includes(q);
      });
    }

    if (filters.status && filters.status !== 'ALL') {
      items = items.filter((item) => item.status === filters.status);
    }

    return items;
  },

  async listEligibleLandlords() {
    const enrolled = await prisma.landlordLedger.findMany({
      where: { isActive: true },
      select: { landlordId: true },
    });
    const enrolledIds = enrolled.map((e) => e.landlordId);

    const landlords = await prisma.user.findMany({
      where: {
        role: 'LANDLORD',
        landlordProfile: { verificationStatus: 'APPROVED' },
        ...(enrolledIds.length ? { id: { notIn: enrolledIds } } : {}),
      },
      include: { landlordProfile: true },
      orderBy: { createdAt: 'desc' },
    });

    return landlords.map((u) => ({
      id: u.id,
      email: u.email,
      fullName: u.landlordProfile?.fullName ?? null,
      businessName: u.landlordProfile?.businessName ?? null,
      phone: u.landlordProfile?.phone ?? null,
    }));
  },

  async getById(id) {
    const ledger = await prisma.landlordLedger.findUnique({
      where: { id },
      include: LEDGER_INCLUDE,
    });
    if (!ledger) throw new NotFoundError('Ledger entry not found');
    return serializeLedger(ledger);
  },

  async create(adminId, data) {
    await LedgerService._assertVerifiedLandlord(data.landlordId);

    const existing = await prisma.landlordLedger.findUnique({
      where: { landlordId: data.landlordId },
    });
    if (existing?.isActive) {
      throw new ConflictError('This landlord is already enrolled in the ledger');
    }

    const nextDueDate = startOfDay(data.nextDueDate);

    const ledger = existing
      ? await prisma.landlordLedger.update({
          where: { id: existing.id },
          data: {
            agreedAmount: data.agreedAmount,
            nextDueDate,
            notes: data.notes ?? null,
            isActive: true,
            createdById: adminId,
            lastPaidAt: null,
          },
          include: LEDGER_INCLUDE,
        })
      : await prisma.landlordLedger.create({
          data: {
            landlordId: data.landlordId,
            agreedAmount: data.agreedAmount,
            nextDueDate,
            notes: data.notes ?? null,
            createdById: adminId,
          },
          include: LEDGER_INCLUDE,
        });

    return serializeLedger(ledger);
  },

  async update(id, data) {
    const ledger = await prisma.landlordLedger.findUnique({ where: { id } });
    if (!ledger) throw new NotFoundError('Ledger entry not found');

    const updated = await prisma.landlordLedger.update({
      where: { id },
      data: {
        ...(data.agreedAmount !== undefined ? { agreedAmount: data.agreedAmount } : {}),
        ...(data.nextDueDate !== undefined ? { nextDueDate: startOfDay(data.nextDueDate) } : {}),
        ...(data.notes !== undefined ? { notes: data.notes } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      },
      include: LEDGER_INCLUDE,
    });

    return serializeLedger(updated);
  },

  async recordPayment(id, adminId, data) {
    const ledger = await prisma.landlordLedger.findUnique({
      where: { id },
      include: { payments: { orderBy: { paidAt: 'desc' }, take: 1 } },
    });
    if (!ledger || !ledger.isActive) throw new NotFoundError('Ledger entry not found');

    const latestPayment = ledger.payments[0] ?? null;
    const { status } = computeLedgerStatus(ledger.nextDueDate, latestPayment);
    if (status === 'PAID') {
      throw new BadRequestError('Current billing period is already marked as paid');
    }

    const periodDueDate = startOfDay(ledger.nextDueDate);
    const amount = data.amount ?? Number(ledger.agreedAmount);
    const paidAt = data.paidAt ? new Date(data.paidAt) : new Date();
    const nextDueDate = advanceDueDate(ledger.nextDueDate);

    const result = await prisma.$transaction(async (tx) => {
      const payment = await tx.landlordLedgerPayment.create({
        data: {
          ledgerId: ledger.id,
          amount,
          paidAt,
          periodDueDate,
          recordedById: adminId,
          notes: data.notes ?? null,
        },
        include: PAYMENT_INCLUDE,
      });

      await tx.landlordLedger.update({
        where: { id: ledger.id },
        data: {
          nextDueDate,
          lastPaidAt: paidAt,
        },
      });

      return payment;
    });

    const refreshed = await prisma.landlordLedger.findUnique({
      where: { id },
      include: LEDGER_INCLUDE,
    });

    return {
      ledger: serializeLedger(refreshed),
      payment: serializeLedgerPayment(result),
    };
  },

  async listPayments(id, { landlordUserId } = {}) {
    const ledger = await prisma.landlordLedger.findUnique({ where: { id } });
    if (!ledger) throw new NotFoundError('Ledger entry not found');

    if (landlordUserId && ledger.landlordId !== landlordUserId) {
      throw new ForbiddenError('You can only view your own ledger history');
    }

    const payments = await prisma.landlordLedgerPayment.findMany({
      where: { ledgerId: id },
      orderBy: { paidAt: 'desc' },
      include: PAYMENT_INCLUDE,
    });

    const proofs = await prisma.landlordLedgerPaymentProof.findMany({
      where: { ledgerId: id, status: 'APPROVED' },
    });

    const proofByPeriod = new Map();
    for (const proof of proofs) {
      const key = startOfDay(proof.periodDueDate).toISOString();
      const existing = proofByPeriod.get(key);
      if (!existing || (proof.reviewedAt && (!existing.reviewedAt || proof.reviewedAt > existing.reviewedAt))) {
        proofByPeriod.set(key, proof);
      }
    }

    return payments.map((payment) => {
      const key = startOfDay(payment.periodDueDate).toISOString();
      return serializeLedgerPayment(payment, { proof: proofByPeriod.get(key) ?? null });
    });
  },

  async getForLandlord(landlordUserId) {
    const ledger = await prisma.landlordLedger.findFirst({
      where: { landlordId: landlordUserId, isActive: true },
      include: {
        ...LEDGER_INCLUDE,
        paymentProofs: {
          where: { status: 'PENDING' },
          orderBy: { submittedAt: 'desc' },
          take: 1,
        },
      },
    });

    if (!ledger) return null;
    return serializeLedger(ledger, { includeLandlord: false });
  },

  getBankDetails() {
    return getLedgerBankDetails();
  },

  async submitPaymentProof(landlordUserId, file) {
    if (!file) throw new BadRequestError('Payment proof file is required');

    const ledger = await prisma.landlordLedger.findFirst({
      where: { landlordId: landlordUserId, isActive: true },
      include: { payments: { orderBy: { paidAt: 'desc' }, take: 1 } },
    });
    if (!ledger) throw new NotFoundError('Ledger entry not found');

    const latestPayment = ledger.payments[0] ?? null;
    const { status } = computeLedgerStatus(ledger.nextDueDate, latestPayment);
    if (status === 'PAID') {
      throw new BadRequestError('Current billing period is already marked as paid');
    }

    const periodDueDate = startOfDay(ledger.nextDueDate);

    const existingPending = await prisma.landlordLedgerPaymentProof.findFirst({
      where: {
        ledgerId: ledger.id,
        periodDueDate,
        status: 'PENDING',
      },
    });
    if (existingPending) {
      throw new ConflictError('A payment proof for this billing period is already awaiting review');
    }

    const proof = await prisma.landlordLedgerPaymentProof.create({
      data: {
        ledgerId: ledger.id,
        landlordId: landlordUserId,
        periodDueDate,
        proofUrl: buildLedgerProofUrl(file.filename),
        fileName: file.originalname ?? null,
      },
      include: {
        landlord: { include: { landlordProfile: true } },
        ledger: true,
      },
    });

    const { notifyAdminsLedgerPaymentProof } = require('../../core/helpers/ledger-notification.helper');
    await notifyAdminsLedgerPaymentProof({
      proof,
      landlordName: proof.landlord?.landlordProfile?.fullName ?? proof.landlord?.email ?? 'Landlord',
      amount: Number(ledger.agreedAmount),
    }).catch((err) => {
      logger.warn('notifyAdminsLedgerPaymentProof failed', { error: err.message });
    });

    return serializeLedgerPaymentProof(proof);
  },

  async listPendingPaymentProofs() {
    const rows = await prisma.landlordLedgerPaymentProof.findMany({
      where: { status: 'PENDING' },
      orderBy: { submittedAt: 'desc' },
      include: {
        landlord: { include: { landlordProfile: true } },
        ledger: true,
      },
    });
    return rows.map((row) => serializeLedgerPaymentProof(row, { includeRelations: true }));
  },

  async approvePaymentProof(proofId, adminId) {
    const proof = await prisma.landlordLedgerPaymentProof.findUnique({
      where: { id: proofId },
      include: {
        ledger: {
          include: { payments: { orderBy: { paidAt: 'desc' }, take: 1 } },
        },
      },
    });
    if (!proof) throw new NotFoundError('Payment proof not found');
    if (proof.status !== 'PENDING') {
      throw new BadRequestError('Payment proof is not pending review');
    }

    const ledger = proof.ledger;
    if (!ledger?.isActive) throw new NotFoundError('Ledger entry not found');

    const latestPayment = ledger.payments[0] ?? null;
    const { status } = computeLedgerStatus(ledger.nextDueDate, latestPayment);
    if (status === 'PAID') {
      throw new BadRequestError('Current billing period is already marked as paid');
    }

    const periodDueDate = startOfDay(ledger.nextDueDate);
    const amount = Number(ledger.agreedAmount);
    const paidAt = new Date();
    const nextDueDate = advanceDueDate(ledger.nextDueDate);

    const result = await prisma.$transaction(async (tx) => {
      const payment = await tx.landlordLedgerPayment.create({
        data: {
          ledgerId: ledger.id,
          amount,
          paidAt,
          periodDueDate,
          recordedById: adminId,
          notes: `Approved payment proof${proof.fileName ? `: ${proof.fileName}` : ''}`,
        },
        include: PAYMENT_INCLUDE,
      });

      await tx.landlordLedger.update({
        where: { id: ledger.id },
        data: { nextDueDate, lastPaidAt: paidAt },
      });

      const updatedProof = await tx.landlordLedgerPaymentProof.update({
        where: { id: proofId },
        data: {
          status: 'APPROVED',
          reviewedAt: new Date(),
          reviewedById: adminId,
        },
      });

      return { payment, proof: updatedProof };
    });

    const refreshed = await prisma.landlordLedger.findUnique({
      where: { id: ledger.id },
      include: LEDGER_LIST_INCLUDE,
    });

    return {
      ledger: serializeLedger(refreshed),
      payment: serializeLedgerPayment(result.payment),
      proof: serializeLedgerPaymentProof(result.proof),
    };
  },

  async rejectPaymentProof(proofId, adminId, notes = null) {
    const proof = await prisma.landlordLedgerPaymentProof.findUnique({
      where: { id: proofId },
    });
    if (!proof) throw new NotFoundError('Payment proof not found');
    if (proof.status !== 'PENDING') {
      throw new BadRequestError('Payment proof is not pending review');
    }

    const updated = await prisma.landlordLedgerPaymentProof.update({
      where: { id: proofId },
      data: {
        status: 'REJECTED',
        reviewedAt: new Date(),
        reviewedById: adminId,
        reviewNotes: notes?.trim() || null,
      },
    });

    return serializeLedgerPaymentProof(updated);
  },

  async listPaymentsForLandlord(landlordUserId) {
    const ledger = await prisma.landlordLedger.findFirst({
      where: { landlordId: landlordUserId, isActive: true },
    });
    if (!ledger) return [];

    return LedgerService.listPayments(ledger.id, { landlordUserId });
  },

  /**
   * Daily job: remind landlords 5 days before next due date.
   */
  async processDueReminders() {
    const { createLandlordLedgerDueReminderNotification } = require('../../core/helpers/ledger-notification.helper');
    const { enqueueLandlordLedgerDueReminderEmail } = require('../../core/helpers/email-queue.helper');

    const ledgers = await prisma.landlordLedger.findMany({
      where: { isActive: true },
      include: {
        landlord: { include: { landlordProfile: true } },
        payments: { orderBy: { paidAt: 'desc' }, take: 1 },
      },
    });

    const today = startOfDay(new Date());
    let sent = 0;

    for (const ledger of ledgers) {
      const latestPayment = ledger.payments[0] ?? null;
      const { status, daysLeft } = computeLedgerStatus(ledger.nextDueDate, latestPayment);

      if (status === 'PAID' || daysLeft !== 5) continue;

      const dueDate = startOfDay(ledger.nextDueDate);
      const existing = await prisma.landlordLedgerReminder.findUnique({
        where: {
          ledgerId_dueDate: {
            ledgerId: ledger.id,
            dueDate,
          },
        },
      });
      if (existing) continue;

      const landlord = ledger.landlord;
      const fullName = landlord.landlordProfile?.fullName ?? 'Landlord';
      const amount = Number(ledger.agreedAmount);
      const dueLabel = dueDate.toLocaleDateString('en-PK', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });

      try {
        await createLandlordLedgerDueReminderNotification({
          userId: landlord.id,
          amount,
          dueDate: dueLabel,
        });

        if (landlord.email) {
          await enqueueLandlordLedgerDueReminderEmail({
            to: landlord.email,
            fullName,
            amount,
            dueDate: dueLabel,
            ledgerUrl: `${process.env.LANDLORD_APP_URL ?? 'http://localhost:5174'}/ledger`,
          });
        }

        await prisma.landlordLedgerReminder.create({
          data: {
            ledgerId: ledger.id,
            dueDate,
          },
        });

        sent += 1;
      } catch (error) {
        logger.error('Ledger reminder failed', {
          ledgerId: ledger.id,
          error: error.message,
        });
      }
    }

    return { sent };
  },
};

module.exports = LedgerService;
