'use strict';

const { z } = require('zod');
const { validate } = require('../../core/helpers/validate.helper');
const { listQuerySchema } = require('../../core/validators/list.query.schema');

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const listHomeTestimonialSchema = listQuerySchema.extend({
  isActive: z.enum(['true', 'false']).optional(),
});

const ratingSchema = z.coerce.number().int().min(1).max(5);

const createHomeTestimonialSchema = z.object({
  name: z.string().min(1).max(191),
  universityLabel: z.string().min(1).max(191),
  body: z.string().min(1).max(5000),
  rating: ratingSchema.optional().default(5),
  isActive: z.boolean().optional().default(true),
});

const updateHomeTestimonialSchema = createHomeTestimonialSchema.partial();

module.exports = {
  validate,
  idParamSchema,
  listHomeTestimonialSchema,
  createHomeTestimonialSchema,
  updateHomeTestimonialSchema,
};
