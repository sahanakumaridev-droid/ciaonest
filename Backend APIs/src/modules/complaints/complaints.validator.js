'use strict';

const { z } = require('zod');
const { validate } = require('../../core/helpers/validate.helper');
const { listQuerySchema } = require('../../core/validators/list.query.schema');

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const listComplaintSchema = listQuerySchema.extend({
  status: z.enum(['PENDING', 'UNDER_REVIEW', 'AWAITING_RESPONSE', 'RESOLVED', 'REJECTED']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
  type: z.enum(['PROPERTY', 'LANDLORD', 'LISTING', 'PLATFORM', 'PAYMENT', 'SAFETY']).optional(),
  propertyId: z.coerce.number().int().positive().optional(),
});

const createComplaintSchema = z.object({
  propertyId: z.coerce.number().int().positive().optional().nullable(),
  listingUrl: z
    .string()
    .max(512)
    .optional()
    .nullable()
    .transform((value) => {
      const trimmed = value?.trim();
      return trimmed || undefined;
    }),
  subject: z.string().min(3).max(255),
  description: z.string().min(10).max(5000),
  type: z.enum(['PROPERTY', 'LANDLORD', 'LISTING', 'PLATFORM', 'PAYMENT', 'SAFETY']),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
  city: z.string().max(100).optional().nullable(),
  evidenceUrls: z.array(z.string().max(512)).max(5).optional(),
});

const updateComplaintSchema = z.object({
  status: z.enum(['PENDING', 'UNDER_REVIEW', 'AWAITING_RESPONSE', 'RESOLVED', 'REJECTED']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
});

const addResponseSchema = z.object({
  body: z.string().min(1).max(5000),
  isInternal: z.boolean().optional(),
});

module.exports = {
  validate,
  idParamSchema,
  listComplaintSchema,
  createComplaintSchema,
  updateComplaintSchema,
  addResponseSchema,
};
