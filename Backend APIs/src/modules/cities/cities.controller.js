'use strict';

const CitiesService = require('./cities.service');
const ResponseTraits = require('../../core/traits/response.traits');
const {
  validate,
  idParamSchema,
  listCitySchema,
  createCitySchema,
  updateCitySchema,
} = require('./cities.validator');

const CitiesController = {
  /** GET /cities */
  async list(req, res, next) {
    try {
      const filters = validate(listCitySchema, req.query);
      const result = await CitiesService.list(filters);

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

  /** GET /cities/:id */
  async getById(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const data = await CitiesService.getById(id);
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  /** POST /cities — ADMIN */
  async create(req, res, next) {
    try {
      const body = validate(createCitySchema, req.body);
      const data = await CitiesService.create(body);
      return ResponseTraits.created(res, data, 'City created');
    } catch (err) {
      next(err);
    }
  },

  /** PATCH /cities/:id — ADMIN */
  async update(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const body = validate(updateCitySchema, req.body);
      const data = await CitiesService.update(id, body);
      return ResponseTraits.success(res, data, 'City updated');
    } catch (err) {
      next(err);
    }
  },

  /** DELETE /cities/:id — ADMIN */
  async remove(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      await CitiesService.remove(id);
      return ResponseTraits.noContent(res);
    } catch (err) {
      next(err);
    }
  },

  /** POST /cities/:id/thumbnail — ADMIN */
  async uploadThumbnail(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const data = await CitiesService.uploadThumbnail(id, req.file);
      return ResponseTraits.success(res, data, 'Thumbnail updated');
    } catch (err) {
      next(err);
    }
  },
};

module.exports = CitiesController;
