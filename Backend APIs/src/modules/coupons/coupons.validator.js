'use strict';

const { z } = require('zod');
const { validate } = require('../../core/helpers/validate.helper');
const { listQuerySchema } = require('../../core/validators/list.query.schema');

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const listCouponSchema = listQuerySchema.extend({
  status: z.enum(['ACTIVE', 'EXPIRED', 'DISABLED']).optional(),
});

const createCouponSchema = z.object({
  code: z.string().min(3).max(64),
  type: z.enum(['FLAT', 'PERCENTAGE', 'UNIVERSITY']),
  discountValue: z.coerce.number().positive(),
  status: z.enum(['ACTIVE', 'EXPIRED', 'DISABLED']).optional(),
  usageLimit: z.coerce.number().int().positive().optional().nullable(),
  startsAt: z.coerce.date(),
  expiresAt: z.coerce.date(),
  universityIds: z.array(z.coerce.number().int().positive()).optional(),
});

const updateCouponSchema = createCouponSchema.partial();

const validateCodeSchema = z.object({
  code: z.string().min(3).max(64),
});

const redeemSchema = z.object({
  propertyId: z.coerce.number().int().positive().optional(),
});

module.exports = {
  validate,
  idParamSchema,
  listCouponSchema,
  createCouponSchema,
  updateCouponSchema,
  validateCodeSchema,
  redeemSchema,
};
