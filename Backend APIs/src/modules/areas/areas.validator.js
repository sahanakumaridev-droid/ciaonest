'use strict';

const { z } = require('zod');
const { validate } = require('../../core/helpers/validate.helper');
const { listQuerySchema } = require('../../core/validators/list.query.schema');

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const listAreaSchema = listQuerySchema.extend({
  cityId: z.coerce.number().int().positive().optional(),
  isActive: z.enum(['true', 'false']).optional(),
  isFeatured: z.enum(['true', 'false']).optional(),
});

const createAreaSchema = z.object({
  cityId: z.coerce.number().int().positive(),
  name: z.string().min(1).max(191),
  slug: z.string().min(1).max(191).optional(),
  description: z.string().max(5000).optional().nullable(),
  isActive: z.boolean().optional().default(true),
  isFeatured: z.boolean().optional().default(false),
  sortOrder: z.coerce.number().int().optional().default(0),
  universityIds: z.array(z.coerce.number().int().positive()).optional(),
});

const updateAreaSchema = createAreaSchema.partial().omit({ cityId: true }).extend({
  cityId: z.coerce.number().int().positive().optional(),
});

module.exports = {
  validate,
  idParamSchema,
  listAreaSchema,
  createAreaSchema,
  updateAreaSchema,
};
