'use strict';

const UniversitiesService = require('./universities.service');
const ResponseTraits = require('../../core/traits/response.traits');
const {
  validate,
  idParamSchema,
  listUniversitySchema,
  createUniversitySchema,
  updateUniversitySchema,
} = require('./universities.validator');

const UniversitiesController = {
  async list(req, res, next) {
    try {
      const filters = validate(listUniversitySchema, req.query);
      const result = await UniversitiesService.list(filters);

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
      const data = await UniversitiesService.getById(id);
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const body = validate(createUniversitySchema, req.body);
      const data = await UniversitiesService.create(body);
      return ResponseTraits.created(res, data, 'University created');
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const body = validate(updateUniversitySchema, req.body);
      const data = await UniversitiesService.update(id, body);
      return ResponseTraits.success(res, data, 'University updated');
    } catch (err) {
      next(err);
    }
  },

  async remove(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      await UniversitiesService.remove(id);
      return ResponseTraits.noContent(res);
    } catch (err) {
      next(err);
    }
  },

  async uploadLogo(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const applyAccent = req.query.applyAccent !== 'false';
      const data = await UniversitiesService.uploadLogo(id, req.file, { applyAccent });
      return ResponseTraits.success(res, data, 'Logo updated');
    } catch (err) {
      next(err);
    }
  },

  async uploadThumbnail(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const data = await UniversitiesService.uploadThumbnail(id, req.file);
      return ResponseTraits.success(res, data, 'Thumbnail updated');
    } catch (err) {
      next(err);
    }
  },

  async detectAccent(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const data = await UniversitiesService.detectAccentFromLogo(id);
      return ResponseTraits.success(res, data, 'Accent color detected');
    } catch (err) {
      next(err);
    }
  },
};

module.exports = UniversitiesController;
