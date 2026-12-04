'use strict';

const { z } = require('zod');
const { validate } = require('../../core/helpers/validate.helper');

const organizeListingSchema = z.object({
  rawText: z.string().min(20).max(8000),
});

const recommendSchema = z.object({
  keyword: z.string().max(200).optional().nullable(),
  city: z.string().max(100).optional().nullable(),
  area: z.string().max(100).optional().nullable(),
  universityId: z.coerce.number().int().positive().optional().nullable(),
  university: z.string().max(191).optional().nullable(),
  minRent: z.coerce.number().min(0).optional().nullable(),
  maxRent: z.coerce.number().min(0).optional().nullable(),
  roomType: z.string().max(40).optional().nullable(),
  gender: z.string().max(40).optional().nullable(),
  facilities: z.array(z.string().max(50)).max(20).optional(),
  excludeIds: z.array(z.coerce.number().int().positive()).max(50).optional(),
});

const chatSchema = z.object({
  message: z.string().min(2).max(1000),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(2000),
      }),
    )
    .max(8)
    .optional(),
});

module.exports = {
  validate,
  organizeListingSchema,
  recommendSchema,
  chatSchema,
};
