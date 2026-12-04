'use strict';

const CouponsService = require('./coupons.service');
const ResponseTraits = require('../../core/traits/response.traits');
const {
  validate,
  idParamSchema,
  listCouponSchema,
  createCouponSchema,
  updateCouponSchema,
  validateCodeSchema,
  redeemSchema,
} = require('./coupons.validator');

function sendList(res, result) {
  if (!result.paginated) return ResponseTraits.success(res, result.items);
  return ResponseTraits.paginated(res, result.items, {
    total: result.total,
    page: result.page,
    limit: result.limit,
    totalPages: result.totalPages,
  });
}

const CouponsController = {
  async list(req, res, next) {
    try {
      const filters = validate(listCouponSchema, req.query);
      const auth = { userRole: req.userRole ?? 'GUEST' };
      const result = await CouponsService.list(auth, filters);
      return sendList(res, result);
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const data = await CouponsService.getById(id);
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const body = validate(createCouponSchema, req.body);
      const data = await CouponsService.create(req.userId, body);
      return ResponseTraits.created(res, data, 'Coupon created');
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const body = validate(updateCouponSchema, req.body);
      const data = await CouponsService.update(id, body);
      return ResponseTraits.success(res, data, 'Coupon updated');
    } catch (err) {
      next(err);
    }
  },

  async validateCode(req, res, next) {
    try {
      const { code } = validate(validateCodeSchema, req.body);
      const data = await CouponsService.validateCode(code, req.userId);
      return ResponseTraits.success(res, data, 'Coupon is valid');
    } catch (err) {
      next(err);
    }
  },

  async redeem(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const body = validate(redeemSchema, req.body);
      const data = await CouponsService.redeem(req.userId, id, body);
      return ResponseTraits.success(res, data, 'Coupon redeemed');
    } catch (err) {
      next(err);
    }
  },
};

module.exports = CouponsController;
