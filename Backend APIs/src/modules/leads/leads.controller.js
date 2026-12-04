'use strict';

const LeadsService = require('./leads.service');
const ResponseTraits = require('../../core/traits/response.traits');
const {
  validate,
  idParamSchema,
  listLeadSchema,
  createLeadSchema,
  updateLeadSchema,
} = require('./leads.validator');

function sendList(res, result) {
  if (!result.paginated) return ResponseTraits.success(res, result.items);
  return ResponseTraits.paginated(res, result.items, {
    total: result.total,
    page: result.page,
    limit: result.limit,
    totalPages: result.totalPages,
  });
}

const LeadsController = {
  async track(req, res, next) {
    try {
      const body = validate(createLeadSchema, req.body);
      const data = await LeadsService.track(
        { userId: req.userId, userRole: req.userRole },
        body,
      );
      return ResponseTraits.created(res, data, 'Lead recorded');
    } catch (err) {
      next(err);
    }
  },

  async list(req, res, next) {
    try {
      const filters = validate(listLeadSchema, req.query);
      const result = await LeadsService.list(
        { userId: req.userId, userRole: req.userRole },
        filters,
      );
      return sendList(res, result);
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const data = await LeadsService.getById(
        { userId: req.userId, userRole: req.userRole },
        id,
      );
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  async updateStatus(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const body = validate(updateLeadSchema, req.body);
      const data = await LeadsService.updateStatus(
        { userId: req.userId, userRole: req.userRole },
        id,
        body,
      );
      return ResponseTraits.success(res, data, 'Lead updated');
    } catch (err) {
      next(err);
    }
  },
};

module.exports = LeadsController;
