'use strict';

const { z } = require('zod');
const { validate } = require('../../core/helpers/validate.helper');
const { listQuerySchema } = require('../../core/validators/list.query.schema');

const leadChannelEnum = z.enum(['MESSAGE', 'WHATSAPP', 'PHONE', 'SAVE', 'VIEW']);
const leadStatusEnum = z.enum(['NEW', 'CONTACTED', 'CLOSED']);

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const listLeadSchema = listQuerySchema.extend({
  status: leadStatusEnum.optional(),
  channel: leadChannelEnum.optional(),
  propertyId: z.coerce.number().int().positive().optional(),
  studentId: z.coerce.number().int().positive().optional(),
});

const createLeadSchema = z.object({
  propertyId: z.coerce.number().int().positive(),
  channel: leadChannelEnum,
  guestName: z.string().max(191).optional().nullable(),
  guestPhone: z.string().max(32).optional().nullable(),
});

const updateLeadSchema = z.object({
  status: leadStatusEnum,
});

module.exports = {
  validate,
  idParamSchema,
  listLeadSchema,
  createLeadSchema,
  updateLeadSchema,
};
