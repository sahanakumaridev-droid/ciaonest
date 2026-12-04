'use strict';

const AreasService = require('./areas.service');
const ResponseTraits = require('../../core/traits/response.traits');
const {
  validate,
  idParamSchema,
  listAreaSchema,
  createAreaSchema,
  updateAreaSchema,
} = require('./areas.validator');

const AreasController = {
  async list(req, res, next) {
    try {
      const filters = validate(listAreaSchema, req.query);
      const result = await AreasService.list(filters);

      if (!result.paginated) {
        return ResponseTraits.success(res, result.items);
      }

      return ResponseTraits.paginated(res, result.items, {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      });
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const data = await AreasService.getById(id);
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const body = validate(createAreaSchema, req.body);
      const data = await AreasService.create(body);
      return ResponseTraits.created(res, data, 'Area created');
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const body = validate(updateAreaSchema, req.body);
      const data = await AreasService.update(id, body);
      return ResponseTraits.success(res, data, 'Area updated');
    } catch (err) {
      next(err);
    }
  },

  async remove(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      await AreasService.remove(id);
      return ResponseTraits.noContent(res);
    } catch (err) {
      next(err);
    }
  },

  async uploadThumbnail(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const data = await AreasService.uploadThumbnail(id, req.file);
      return ResponseTraits.success(res, data, 'Thumbnail updated');
    } catch (err) {
      next(err);
    }
  },
};

module.exports = AreasController;
