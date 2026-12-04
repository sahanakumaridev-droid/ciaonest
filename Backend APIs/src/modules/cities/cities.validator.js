'use strict';

const { z } = require('zod');
const { validate } = require('../../core/helpers/validate.helper');
const { listQuerySchema } = require('../../core/validators/list.query.schema');

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const listCitySchema = listQuerySchema.extend({
  isActive: z.enum(['true', 'false']).optional(),
  phase: z.coerce.number().int().min(1).optional(),
});

const createCitySchema = z.object({
  name: z.string().min(1).max(100),
  isActive: z.boolean().optional().default(true),
});

const updateCitySchema = createCitySchema.partial();

module.exports = {
  validate,
  idParamSchema,
  listCitySchema,
  createCitySchema,
  updateCitySchema,
};
