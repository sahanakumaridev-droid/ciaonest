'use strict';

const { computeLedgerStatus } = require('../helpers/ledger.helper');

/**
 * @param {object|null} payment
 */
function serializeLedgerPayment(payment, options = {}) {
  if (!payment) return null;

  const recordedBy = payment.recordedBy
    ? {
        id: payment.recordedBy.id,
        email: payment.recordedBy.email,
        displayName: payment.recordedBy.displayName ?? null,
      }
    : null;

  const proof = options.proof ?? null;

  return {
    id: payment.id,
    ledgerId: payment.ledgerId,
    amount: Number(payment.amount),
    paidAt: payment.paidAt,
    periodDueDate: payment.periodDueDate,
    notes: payment.notes ?? null,
    proofUrl: proof?.proofUrl ?? null,
    proofFileName: proof?.fileName ?? null,
    recordedBy,
    createdAt: payment.createdAt,
  };
}

/**
 * @param {object|null} proof
 */
function serializeLedgerPaymentProof(proof, options = {}) {
  if (!proof) return null;

  const base = {
    id: proof.id,
    ledgerId: proof.ledgerId,
    landlordId: proof.landlordId,
    periodDueDate: proof.periodDueDate,
    proofUrl: proof.proofUrl,
    fileName: proof.fileName ?? null,
    status: proof.status,
    submittedAt: proof.submittedAt,
    reviewedAt: proof.reviewedAt ?? null,
    reviewNotes: proof.reviewNotes ?? null,
  };

  if (options.includeRelations) {
    if (proof.landlord) {
      base.landlord = {
        id: proof.landlord.id,
        email: proof.landlord.email,
        fullName: proof.landlord.landlordProfile?.fullName ?? null,
        businessName: proof.landlord.landlordProfile?.businessName ?? null,
      };
    }
    if (proof.ledger) {
      base.agreedAmount = Number(proof.ledger.agreedAmount);
      base.nextDueDate = proof.ledger.nextDueDate;
    }
  }

  return base;
}

/**
 * @param {object|null} ledger
 * @param {{ includeLandlord?: boolean }} [options]
 */
function serializeLedger(ledger, options = {}) {
  if (!ledger) return null;

  const latestPayment = ledger.payments?.[0] ?? null;
  const { status, daysLeft } = computeLedgerStatus(ledger.nextDueDate, latestPayment);
  const pendingProof = ledger.paymentProofs?.find((p) => p.status === 'PENDING') ?? null;

  const landlord = ledger.landlord
    ? {
        id: ledger.landlord.id,
        email: ledger.landlord.email,
        fullName: ledger.landlord.landlordProfile?.fullName ?? null,
        businessName: ledger.landlord.landlordProfile?.businessName ?? null,
        phone: ledger.landlord.landlordProfile?.phone ?? null,
        verificationStatus: ledger.landlord.landlordProfile?.verificationStatus ?? null,
      }
    : null;

  const base = {
    id: ledger.id,
    landlordId: ledger.landlordId,
    agreedAmount: Number(ledger.agreedAmount),
    nextDueDate: ledger.nextDueDate,
    lastPaidAt: ledger.lastPaidAt,
    isActive: ledger.isActive,
    notes: ledger.notes ?? null,
    status,
    daysLeft,
    latestPayment: latestPayment ? serializeLedgerPayment(latestPayment) : null,
    pendingProof: pendingProof ? serializeLedgerPaymentProof(pendingProof) : null,
    createdAt: ledger.createdAt,
    updatedAt: ledger.updatedAt,
  };

  if (options.includeLandlord !== false) {
    base.landlord = landlord;
  }

  return base;
}

module.exports = {
  serializeLedger,
  serializeLedgerPayment,
  serializeLedgerPaymentProof,
};
