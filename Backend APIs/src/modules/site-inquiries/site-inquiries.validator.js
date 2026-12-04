'use strict';

const { z } = require('zod');
const { validate } = require('../../core/helpers/validate.helper');
const { listQuerySchema } = require('../../core/validators/list.query.schema');

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const listSiteInquirySchema = listQuerySchema.extend({
  type: z.enum(['CONTACT', 'PROGRAM_APPLICATION']).optional(),
  status: z.enum(['NEW', 'READ', 'ARCHIVED']).optional(),
});

const createContactSchema = z.object({
  type: z.literal('CONTACT'),
  name: z.string().min(2).max(191),
  email: z.string().email().max(191),
  phone: z.string().max(32).optional().nullable(),
  subject: z.string().min(3).max(255),
  message: z.string().min(10).max(5000),
});

const createProgramApplicationSchema = z.object({
  type: z.literal('PROGRAM_APPLICATION'),
  name: z.string().min(2).max(191),
  email: z.string().email().max(191),
  phone: z.string().max(32).optional().nullable(),
  programTitle: z.string().min(2).max(255),
  userType: z.string().min(1).max(64),
  message: z.string().min(10).max(5000),
});

const createSiteInquirySchema = z.discriminatedUnion('type', [
  createContactSchema,
  createProgramApplicationSchema,
]);

const updateSiteInquirySchema = z.object({
  status: z.enum(['NEW', 'READ', 'ARCHIVED']),
});

module.exports = {
  validate,
  idParamSchema,
  listSiteInquirySchema,
  createSiteInquirySchema,
  updateSiteInquirySchema,
};
