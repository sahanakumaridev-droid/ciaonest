'use strict';

const { z } = require('zod');
const { validate } = require('../../core/helpers/validate.helper');
const { listQuerySchema } = require('../../core/validators/list.query.schema');
const { plainTextFromHtml } = require('../../core/helpers/rich-text.helper');

const categoryEnum = z.enum([
  'FREE_COURSE', 'INTERNSHIP', 'STUDY_NOTES', 'SCHOLARSHIP', 'WORKSHOP', 'TOOL', 'GENERAL',
]);

const statusEnum = z.enum(['DRAFT', 'ACTIVE', 'EXPIRED', 'ARCHIVED']);

const submissionStatusEnum = z.enum(['PENDING', 'APPROVED', 'REJECTED']);

const richDescriptionSchema = z
  .string()
  .max(50000)
  .refine((v) => plainTextFromHtml(v).length >= 10, 'Description must be at least 10 characters');

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const listOpportunitySchema = listQuerySchema.extend({
  status: statusEnum.optional(),
  category: categoryEnum.optional(),
  universityId: z.coerce.number().int().positive().optional(),
  city: z.string().optional(),
  pinned: z.enum(['true', 'false']).optional(),
  search: z.string().optional(),
});

const createOpportunitySchema = z.object({
  title: z.string().min(3).max(255),
  category: categoryEnum,
  summary: z.string().min(10).max(500),
  description: richDescriptionSchema,
  provider: z.string().max(191).optional().nullable(),
  externalUrl: z.string().url().max(512).optional().nullable().or(z.literal('').transform(() => null)),
  attachmentUrl: z.string().max(512).optional().nullable(),
  coverImageUrl: z.string().max(512).optional().nullable(),
  tags: z.array(z.string().max(50)).max(10).optional().nullable(),
  status: statusEnum.optional(),
  isPinned: z.coerce.boolean().optional(),
  startsAt: z.coerce.date().optional().nullable(),
  expiresAt: z.coerce.date().optional().nullable(),
  universityId: z.coerce.number().int().positive().optional().nullable(),
  city: z.string().max(100).optional().nullable(),
  sortOrder: z.coerce.number().int().min(0).optional(),
});

const updateOpportunitySchema = createOpportunitySchema.partial();

const createSubmissionSchema = z.object({
  title: z.string().min(3).max(255),
  category: categoryEnum,
  summary: z.string().min(10).max(500),
  description: richDescriptionSchema,
  externalUrl: z.string().url().max(512).optional().nullable().or(z.literal('').transform(() => null)),
});

const reviewSubmissionSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  adminNote: z.string().max(2000).optional().nullable(),
});

const listSubmissionSchema = listQuerySchema.extend({
  status: submissionStatusEnum.optional(),
});

module.exports = {
  validate,
  idParamSchema,
  listOpportunitySchema,
  createOpportunitySchema,
  updateOpportunitySchema,
  createSubmissionSchema,
  reviewSubmissionSchema,
  listSubmissionSchema,
};
