'use strict';

const ReferralsService = require('./referrals.service');
const ResponseTraits = require('../../core/traits/response.traits');
const { validate, listReferralSchema, inviteSchema } = require('./referrals.validator');

function sendList(res, result) {
  if (!result.paginated) return ResponseTraits.success(res, result.items);
  return ResponseTraits.paginated(res, result.items, {
    total: result.total,
    page: result.page,
    limit: result.limit,
    totalPages: result.totalPages,
  });
}

const ReferralsController = {
  async getMe(req, res, next) {
    try {
      const data = await ReferralsService.getMyStats(req.userId);
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  async invite(req, res, next) {
    try {
      const body = validate(inviteSchema, req.body);
      const data = await ReferralsService.invite(req.userId, body);
      return ResponseTraits.created(res, data, 'Invite recorded');
    } catch (err) {
      next(err);
    }
  },

  async list(req, res, next) {
    try {
      const filters = validate(listReferralSchema, req.query);
      const result = await ReferralsService.list(filters);
      return sendList(res, result);
    } catch (err) {
      next(err);
    }
  },
};

module.exports = ReferralsController;
