'use strict';

const HomeTestimonialsService = require('./home-testimonials.service');
const ResponseTraits = require('../../core/traits/response.traits');
const {
  validate,
  idParamSchema,
  listHomeTestimonialSchema,
  createHomeTestimonialSchema,
  updateHomeTestimonialSchema,
} = require('./home-testimonials.validator');

const HomeTestimonialsController = {
  async list(req, res, next) {
    try {
      const filters = validate(listHomeTestimonialSchema, req.query);
      const result = await HomeTestimonialsService.list(filters);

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
      const data = await HomeTestimonialsService.getById(id);
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const body = validate(createHomeTestimonialSchema, req.body);
      const data = await HomeTestimonialsService.create(body);
      return ResponseTraits.created(res, data, 'Testimonial created');
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const body = validate(updateHomeTestimonialSchema, req.body);
      const data = await HomeTestimonialsService.update(id, body);
      return ResponseTraits.success(res, data, 'Testimonial updated');
    } catch (err) {
      next(err);
    }
  },

  async remove(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      await HomeTestimonialsService.remove(id);
      return ResponseTraits.noContent(res);
    } catch (err) {
      next(err);
    }
  },

  async uploadAvatar(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const data = await HomeTestimonialsService.uploadAvatar(id, req.file);
      return ResponseTraits.success(res, data, 'Avatar updated');
    } catch (err) {
      next(err);
    }
  },
};

module.exports = HomeTestimonialsController;
