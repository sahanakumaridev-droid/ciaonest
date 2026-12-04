'use strict';

const { z } = require('zod');
const { validate } = require('../../core/helpers/validate.helper');
const { listQuerySchema } = require('../../core/validators/list.query.schema');
const { userStatusSchema } = require('../auth/auth.validator');

const genderTypeEnum = z.enum(['MALE', 'FEMALE', 'MIXED']);

const userIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const listStudentSchema = listQuerySchema.extend({
  city: z.string().optional(),
  universityId: z.coerce.number().int().positive().optional(),
  status: z.enum(['ACTIVE', 'PENDING', 'SUSPENDED']).optional(),
});

const notificationPrefsSchema = z.object({
  email: z.boolean().optional(),
  sms: z.boolean().optional(),
  messages: z.boolean().optional(),
  priceDrops: z.boolean().optional(),
}).optional();

const updateStudentProfileSchema = z.object({
  fullName: z.string().min(1).max(191).optional(),
  phone: z.string().max(32).optional().nullable(),
  avatarUrl: z.string().max(512).optional().nullable(),
  universityId: z.coerce.number().int().positive().optional().nullable(),
  program: z.string().max(191).optional().nullable(),
  yearOfStudy: z.string().max(32).optional().nullable(),
  city: z.string().max(100).optional().nullable(),
  preferredAreas: z.array(z.string()).optional(),
  budgetMin: z.coerce.number().int().min(0).optional().nullable(),
  budgetMax: z.coerce.number().int().min(0).optional().nullable(),
  genderPreference: genderTypeEnum.optional().nullable(),
  notificationPrefs: notificationPrefsSchema,
});

module.exports = {
  validate,
  userIdParamSchema,
  listStudentSchema,
  updateStudentProfileSchema,
  userStatusSchema,
};
