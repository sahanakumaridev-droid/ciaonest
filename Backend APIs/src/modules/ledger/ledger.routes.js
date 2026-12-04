'use strict';

const { Router } = require('express');
const LedgerController = require('./ledger.controller');
const authenticate = require('../../core/middleware/auth.middleware');
const authorize = require('../../core/middleware/rbac.middleware');
const { uploadLedgerPaymentProof } = require('../../uploads/ledger-proof.multer');
const { BadRequestError } = require('../../core/traits/error.traits');

const router = Router();

function handleProofUpload(req, res, next) {
  uploadLedgerPaymentProof(req, res, (err) => {
    if (err) {
      return next(new BadRequestError(err.message || 'Payment proof upload failed'));
    }
    next();
  });
}

router.get('/bank-details', authenticate, authorize('LANDLORD'), LedgerController.getBankDetails);
router.get('/me', authenticate, authorize('LANDLORD'), LedgerController.getMine);
router.get('/me/payments', authenticate, authorize('LANDLORD'), LedgerController.listMyPayments);
router.post(
  '/me/payment-proof',
  authenticate,
  authorize('LANDLORD'),
  handleProofUpload,
  LedgerController.submitPaymentProof,
);

router.get('/', authenticate, authorize('ADMIN'), LedgerController.list);
router.get('/payment-proofs/pending', authenticate, authorize('ADMIN'), LedgerController.listPendingPaymentProofs);
router.get('/eligible-landlords', authenticate, authorize('ADMIN'), LedgerController.listEligibleLandlords);
router.post('/', authenticate, authorize('ADMIN'), LedgerController.create);
router.get('/:id', authenticate, authorize('ADMIN'), LedgerController.getById);
router.patch('/:id', authenticate, authorize('ADMIN'), LedgerController.update);
router.delete('/:id', authenticate, authorize('ADMIN'), LedgerController.deactivate);
router.post('/:id/payment-received', authenticate, authorize('ADMIN'), LedgerController.recordPayment);
router.get('/:id/payments', authenticate, authorize('ADMIN'), LedgerController.listPayments);
router.post('/payment-proofs/:id/approve', authenticate, authorize('ADMIN'), LedgerController.approvePaymentProof);
router.post('/payment-proofs/:id/reject', authenticate, authorize('ADMIN'), LedgerController.rejectPaymentProof);

module.exports = router;
