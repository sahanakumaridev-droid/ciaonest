'use strict';

const ComplaintsService = require('./complaints.service');
const ResponseTraits = require('../../core/traits/response.traits');
const {
  validate,
  idParamSchema,
  listComplaintSchema,
  createComplaintSchema,
  updateComplaintSchema,
  addResponseSchema,
} = require('./complaints.validator');

function sendList(res, result) {
  if (!result.paginated) return ResponseTraits.success(res, result.items);
  return ResponseTraits.paginated(res, result.items, {
    total: result.total,
    page: result.page,
    limit: result.limit,
    totalPages: result.totalPages,
  });
}

const ComplaintsController = {
  async list(req, res, next) {
    try {
      const filters = validate(listComplaintSchema, req.query);
      const result = await ComplaintsService.list(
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
      const data = await ComplaintsService.getById(
        { userId: req.userId, userRole: req.userRole },
        id,
      );
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const body = validate(createComplaintSchema, req.body);
      const data = await ComplaintsService.create(
        { userId: req.userId, userRole: req.userRole },
        body,
      );
      return ResponseTraits.created(res, data, 'Complaint filed');
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const body = validate(updateComplaintSchema, req.body);
      const data = await ComplaintsService.update(
        { userId: req.userId, userRole: req.userRole },
        id,
        body,
      );
      return ResponseTraits.success(res, data, 'Complaint updated');
    } catch (err) {
      next(err);
    }
  },

  async addResponse(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const body = validate(addResponseSchema, req.body);
      const data = await ComplaintsService.addResponse(
        { userId: req.userId, userRole: req.userRole },
        id,
        body,
      );
      return ResponseTraits.created(res, data, 'Response added');
    } catch (err) {
      next(err);
    }
  },
};

module.exports = ComplaintsController;
