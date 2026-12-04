'use strict';

const { z } = require('zod');
const { validate } = require('../../core/helpers/validate.helper');

const parseSearchPromptSchema = z.object({
  prompt: z.string().min(3).max(500),
});

const parsedFiltersSchema = z.object({
  keyword: z.string().nullable(),
  city: z.string().nullable(),
  area: z.string().nullable(),
  universityId: z.number().int().positive().nullable(),
  university: z.string().nullable(),
  minRent: z.number().int().nullable(),
  maxRent: z.number().int().nullable(),
  roomType: z.enum(['shared', 'private', 'apartment', 'hostel']).nullable(),
  gender: z.enum(['boys', 'girls', 'coed']).nullable(),
  facilities: z.array(z.string()),
  verifiedOnly: z.boolean(),
  fallback: z.boolean(),
});

module.exports = {
  validate,
  parseSearchPromptSchema,
  parsedFiltersSchema,
};
