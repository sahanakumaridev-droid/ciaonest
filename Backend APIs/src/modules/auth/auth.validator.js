'use strict';

const { z } = require('zod');
const { validate } = require('../../core/helpers/validate.helper');
const {
  looksLikeEmail,
  isValidPhoneInput,
} = require('../../core/helpers/phone.helper');

const loginSchema = z
  .object({
    emailOrPhone: z.string().trim().min(1).max(191).optional(),
    email: z.string().trim().min(1).max(191).optional(),
    password: z.string().min(6).max(128),
  })
  .superRefine((data, ctx) => {
    const identifier = (data.emailOrPhone || data.email || '').trim();
    if (!identifier) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Email or phone is required',
        path: ['emailOrPhone'],
      });
      return;
    }

    if (looksLikeEmail(identifier)) {
      if (!z.string().email().safeParse(identifier).success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Enter a valid email address',
          path: ['emailOrPhone'],
        });
      }
      return;
    }

    if (!isValidPhoneInput(identifier)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Enter a valid email or phone number',
        path: ['emailOrPhone'],
      });
    }
  })
  .transform((data) => ({
    emailOrPhone: (data.emailOrPhone || data.email || '').trim(),
    password: data.password,
  }));

const registerStudentSchema = z.object({
  email: z.string().email().max(191),
  password: z.string().min(6).max(128),
  fullName: z.string().min(1).max(191),
  phone: z.string().max(32).optional().nullable(),
  city: z.string().max(100).optional().nullable(),
  universityId: z.coerce.number().int().positive().optional().nullable(),
  referralCodeUsed: z.string().max(32).optional(),
});

const registerLandlordSchema = z
  .object({
    email: z
      .union([z.string().email().max(191), z.literal('')])
      .optional()
      .nullable()
      .transform((v) => {
        if (v == null) return null;
        const trimmed = String(v).trim();
        return trimmed ? trimmed.toLowerCase() : null;
      }),
    password: z.string().min(6).max(128),
    fullName: z.string().min(1).max(191),
    phone: z
      .union([z.string().max(32), z.literal('')])
      .optional()
      .nullable()
      .transform((v) => {
        if (v == null) return null;
        const trimmed = String(v).trim();
        return trimmed || null;
      }),
    address: z.string().min(5).max(512),
    city: z.string().min(1).max(100),
    businessName: z.string().max(191).optional().nullable(),
  })
  .superRefine((data, ctx) => {
    if (!data.email && !data.phone) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Provide an email or phone number',
        path: ['email'],
      });
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Provide an email or phone number',
        path: ['phone'],
      });
      return;
    }

    if (data.phone && !isValidPhoneInput(data.phone)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Enter a valid phone number',
        path: ['phone'],
      });
    }
  });

const refreshSchema = z.object({
  refreshToken: z.string().min(10),
});

const forgotPasswordSchema = z.object({
  email: z.string().email().max(191),
  role: z.enum(['LANDLORD', 'STUDENT', 'ADMIN']).optional(),
});

const resetPasswordSchema = z.object({
  token: z.string().min(32).max(128),
  password: z.string().min(6).max(128),
});

const userStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'PENDING', 'SUSPENDED']),
});

const adminNotificationPrefsSchema = z.object({
  listings: z.boolean().optional(),
  landlords: z.boolean().optional(),
  complaints: z.boolean().optional(),
  reviews: z.boolean().optional(),
  jobs: z.boolean().optional(),
  email: z.boolean().optional(),
}).optional();

const updateMeSchema = z.object({
  displayName: z.string().trim().min(2).max(191).optional(),
  email: z.string().email().max(191).optional(),
  notificationPrefs: adminNotificationPrefsSchema,
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(6).max(128),
  newPassword: z.string().min(6).max(128),
});

module.exports = {
  validate,
  loginSchema,
  registerStudentSchema,
  registerLandlordSchema,
  refreshSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  userStatusSchema,
  updateMeSchema,
  changePasswordSchema,
};
