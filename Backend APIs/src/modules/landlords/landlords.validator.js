'use strict';

const { z } = require('zod');
const { validate } = require('../../core/helpers/validate.helper');
const { listQuerySchema } = require('../../core/validators/list.query.schema');
const { userStatusSchema } = require('../auth/auth.validator');

const userIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const listLandlordSchema = listQuerySchema.extend({
  city: z.string().optional(),
  verificationStatus: z.enum(['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED']).optional(),
  cnicStatus: z.enum(['PENDING', 'APPROVED', 'REJECTED']).optional(),
  status: z.enum(['ACTIVE', 'PENDING', 'SUSPENDED']).optional(),
});

const notificationPrefsSchema = z.object({
  email: z.boolean().optional(),
  sms: z.boolean().optional(),
  leads: z.boolean().optional(),
  messages: z.boolean().optional(),
  reviews: z.boolean().optional(),
  complaints: z.boolean().optional(),
  listingApproval: z.boolean().optional(),
}).optional();

const updateLandlordProfileSchema = z.object({
  fullName: z.string().min(1).max(191).optional(),
  phone: z.string().max(32).optional().nullable(),
  businessName: z.string().max(191).optional().nullable(),
  avatarUrl: z.string().max(512).optional().nullable(),
  city: z.string().max(100).optional().nullable(),
  cnicNumber: z.string().max(32).optional().nullable(),
  notificationPrefs: notificationPrefsSchema,
});

const rejectVerificationSchema = z.object({
  rejectionReason: z.string().min(3).max(2000),
});

const uploadDocumentsSchema = z.object({
  cnicNumber: z.string().min(13).max(15),
});

module.exports = {
  validate,
  userIdParamSchema,
  listLandlordSchema,
  updateLandlordProfileSchema,
  rejectVerificationSchema,
  uploadDocumentsSchema,
  userStatusSchema,
};
