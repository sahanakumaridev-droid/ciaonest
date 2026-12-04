'use strict';

const LedgerService = require('./ledger.service');
const ResponseTraits = require('../../core/traits/response.traits');
const {
  validate,
  idParamSchema,
  listLedgerSchema,
  createLedgerSchema,
  updateLedgerSchema,
  paymentReceivedSchema,
  rejectPaymentProofSchema,
} = require('./ledger.validator');

const LedgerController = {
  async list(req, res, next) {
    try {
      const filters = validate(listLedgerSchema, req.query);
      const items = await LedgerService.list(filters);
      return ResponseTraits.success(res, items);
    } catch (err) {
      next(err);
    }
  },

  async listEligibleLandlords(req, res, next) {
    try {
      const items = await LedgerService.listEligibleLandlords();
      return ResponseTraits.success(res, items);
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const data = await LedgerService.getById(id);
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const body = validate(createLedgerSchema, req.body);
      const data = await LedgerService.create(req.userId, body);
      return ResponseTraits.created(res, data, 'Landlord added to ledger');
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const body = validate(updateLedgerSchema, req.body);
      const data = await LedgerService.update(id, body);
      return ResponseTraits.success(res, data, 'Ledger updated');
    } catch (err) {
      next(err);
    }
  },

  async recordPayment(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const body = validate(paymentReceivedSchema, req.body);
      const data = await LedgerService.recordPayment(id, req.userId, body);
      return ResponseTraits.success(res, data, 'Payment recorded');
    } catch (err) {
      next(err);
    }
  },

  async listPayments(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const items = await LedgerService.listPayments(id);
      return ResponseTraits.success(res, items);
    } catch (err) {
      next(err);
    }
  },

  async deactivate(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const data = await LedgerService.update(id, { isActive: false });
      return ResponseTraits.success(res, data, 'Landlord removed from ledger');
    } catch (err) {
      next(err);
    }
  },

  async getMine(req, res, next) {
    try {
      const data = await LedgerService.getForLandlord(req.userId);
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  async listMyPayments(req, res, next) {
    try {
      const items = await LedgerService.listPaymentsForLandlord(req.userId);
      return ResponseTraits.success(res, items);
    } catch (err) {
      next(err);
    }
  },

  async getBankDetails(req, res, next) {
    try {
      const data = LedgerService.getBankDetails();
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  async submitPaymentProof(req, res, next) {
    try {
      const data = await LedgerService.submitPaymentProof(req.userId, req.file);
      return ResponseTraits.created(res, data, 'Payment proof submitted for review');
    } catch (err) {
      next(err);
    }
  },

  async listPendingPaymentProofs(req, res, next) {
    try {
      const items = await LedgerService.listPendingPaymentProofs();
      return ResponseTraits.success(res, items);
    } catch (err) {
      next(err);
    }
  },

  async approvePaymentProof(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const data = await LedgerService.approvePaymentProof(id, req.userId);
      return ResponseTraits.success(res, data, 'Payment proof approved and payment recorded');
    } catch (err) {
      next(err);
    }
  },

  async rejectPaymentProof(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const body = validate(rejectPaymentProofSchema, req.body);
      const data = await LedgerService.rejectPaymentProof(id, req.userId, body.reviewNotes);
      return ResponseTraits.success(res, data, 'Payment proof rejected');
    } catch (err) {
      next(err);
    }
  },
};

module.exports = LedgerController;
