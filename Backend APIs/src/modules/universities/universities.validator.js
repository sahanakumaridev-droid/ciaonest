'use strict';

const { z } = require('zod');
const { validate } = require('../../core/helpers/validate.helper');
const { listQuerySchema } = require('../../core/validators/list.query.schema');

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const hexColor = z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional().nullable();

const listUniversitySchema = listQuerySchema.extend({
  isActive: z.enum(['true', 'false']).optional(),
  isFeatured: z.enum(['true', 'false']).optional(),
  city: z.string().optional(),
  cityId: z.coerce.number().int().positive().optional(),
});

const createUniversitySchema = z
  .object({
    name: z.string().min(1).max(255),
    shortName: z.string().max(64).optional().nullable(),
    cityId: z.coerce.number().int().positive().optional(),
    city: z.string().min(1).max(100).optional(),
    slug: z.string().min(1).max(191).optional(),
    isActive: z.boolean().optional().default(true),
    isFeatured: z.boolean().optional().default(false),
    sortOrder: z.coerce.number().int().optional().default(0),
    accentColor: hexColor,
    accentColorAuto: z.boolean().optional(),
    areaIds: z.array(z.coerce.number().int().positive()).optional(),
  })
  .refine((d) => d.cityId || d.city, { message: 'cityId or city is required' });

const updateUniversitySchema = z.object({
  name: z.string().min(1).max(255).optional(),
  shortName: z.string().max(64).optional().nullable(),
  cityId: z.coerce.number().int().positive().optional(),
  city: z.string().min(1).max(100).optional(),
  slug: z.string().min(1).max(191).optional(),
  isActive: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  sortOrder: z.coerce.number().int().optional(),
  accentColor: hexColor,
  accentColorAuto: z.boolean().optional(),
  areaIds: z.array(z.coerce.number().int().positive()).optional(),
});

module.exports = {
  validate,
  idParamSchema,
  listUniversitySchema,
  createUniversitySchema,
  updateUniversitySchema,
};
