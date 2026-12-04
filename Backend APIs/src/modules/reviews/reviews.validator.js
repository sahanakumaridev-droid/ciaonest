'use strict';

const { z } = require('zod');
const { validate } = require('../../core/helpers/validate.helper');
const { listQuerySchema } = require('../../core/validators/list.query.schema');

const ratingField = z.coerce.number().int().min(1).max(5);

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const listReviewSchema = listQuerySchema.extend({
  propertyId: z.coerce.number().int().positive().optional(),
  studentId: z.coerce.number().int().positive().optional(),
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED']).optional(),
  flagged: z.enum(['true', 'false']).optional(),
});

const createReviewSchema = z.object({
  propertyId: z.coerce.number().int().positive(),
  overallRating: ratingField,
  cleanliness: ratingField.optional(),
  security: ratingField.optional(),
  internetQuality: ratingField.optional(),
  facilities: ratingField.optional(),
  location: ratingField.optional(),
  valueForMoney: ratingField.optional(),
  body: z.string().min(10).max(5000),
  mediaUrls: z.array(z.string().max(512)).max(5).optional(),
});

const landlordReplySchema = z.object({
  landlordReply: z.string().min(1).max(2000),
});

const rejectReviewSchema = z.object({
  flagReason: z.string().max(255).optional(),
});

const flagReviewSchema = z.object({
  flagged: z.boolean(),
  flagReason: z.string().max(255).optional().nullable(),
});

module.exports = {
  validate,
  idParamSchema,
  listReviewSchema,
  createReviewSchema,
  landlordReplySchema,
  rejectReviewSchema,
  flagReviewSchema,
};
