'use strict';

const SeoService = require('./seo.service');
const ResponseTraits = require('../../core/traits/response.traits');
const {
  validate,
  idParamSchema,
  listSeoSchema,
  seoBodySchema,
  updateSeoSchema,
  publicLookupSchema,
} = require('./seo.validator');

function sendList(res, result) {
  if (!result.paginated) return ResponseTraits.success(res, result.items);
  return ResponseTraits.paginated(res, result.items, {
    total: result.total,
    page: result.page,
    limit: result.limit,
    totalPages: result.totalPages,
  });
}

const SeoController = {
  async list(req, res, next) {
    try {
      const filters = validate(listSeoSchema, req.query);
      const result = await SeoService.list(filters);
      return sendList(res, result);
    } catch (err) {
      next(err);
    }
  },

  async lookup(req, res, next) {
    try {
      const { pagePath } = validate(publicLookupSchema, req.query);
      const data = await SeoService.getByPath(pagePath);
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const data = await SeoService.getById(id);
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const body = validate(seoBodySchema, req.body);
      const data = await SeoService.create(body);
      return ResponseTraits.created(res, data);
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const body = validate(updateSeoSchema, req.body);
      const data = await SeoService.update(id, body);
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  async remove(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      await SeoService.remove(id);
      return ResponseTraits.success(res, { deleted: true });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = SeoController;
