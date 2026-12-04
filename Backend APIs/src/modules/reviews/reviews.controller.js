'use strict';

const ReviewsService = require('./reviews.service');
const ResponseTraits = require('../../core/traits/response.traits');
const {
  validate,
  idParamSchema,
  listReviewSchema,
  createReviewSchema,
  landlordReplySchema,
  rejectReviewSchema,
  flagReviewSchema,
} = require('./reviews.validator');

function sendList(res, result) {
  if (!result.paginated) return ResponseTraits.success(res, result.items);
  return ResponseTraits.paginated(res, result.items, {
    total: result.total,
    page: result.page,
    limit: result.limit,
    totalPages: result.totalPages,
  });
}

const ReviewsController = {
  async list(req, res, next) {
    try {
      const filters = validate(listReviewSchema, req.query);
      const auth = {
        userId: req.userId,
        userRole: req.userRole ?? 'GUEST',
      };
      const result = await ReviewsService.list(auth, filters);
      return sendList(res, result);
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const auth = { userId: req.userId, userRole: req.userRole ?? 'GUEST' };
      const data = await ReviewsService.getById(auth, id);
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const body = validate(createReviewSchema, req.body);
      const data = await ReviewsService.create(req.userId, body);
      return ResponseTraits.created(res, data, 'Review published');
    } catch (err) {
      next(err);
    }
  },

  async reply(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const body = validate(landlordReplySchema, req.body);
      const data = await ReviewsService.landlordReply(req.userId, id, body);
      return ResponseTraits.success(res, data, 'Reply posted');
    } catch (err) {
      next(err);
    }
  },

  async approve(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const data = await ReviewsService.approve(req.userId, id);
      return ResponseTraits.success(res, data, 'Review approved');
    } catch (err) {
      next(err);
    }
  },

  async reject(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const body = validate(rejectReviewSchema, req.body);
      const data = await ReviewsService.reject(req.userId, id, body);
      return ResponseTraits.success(res, data, 'Review rejected');
    } catch (err) {
      next(err);
    }
  },

  async remove(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const data = await ReviewsService.remove(req.userId, id);
      return ResponseTraits.success(res, data, 'Review removed');
    } catch (err) {
      next(err);
    }
  },

  async flag(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const body = validate(flagReviewSchema, req.body);
      const data = await ReviewsService.flag(req.userId, id, body);
      return ResponseTraits.success(res, data, 'Review updated');
    } catch (err) {
      next(err);
    }
  },
};

module.exports = ReviewsController;
