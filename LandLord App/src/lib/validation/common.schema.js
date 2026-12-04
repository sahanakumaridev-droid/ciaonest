import { z } from 'zod';

export const messageBodySchema = z.object({
  body: z.string().trim().max(4000, 'Message is too long').optional(),
}).superRefine((data, ctx) => {
  const body = data.body?.trim() ?? '';
  if (!body) {
    ctx.addIssue({
      code: 'custom',
      message: 'Add a message or attach a file',
      path: ['body'],
    });
  }
});

/** Validate when sending text only (no attachment) */
export function validateTextMessage(body) {
  return messageBodySchema.safeParse({ body });
}

/** Validate when sending with optional caption + attachment */
export function validateMessageSend({ body, file }) {
  const trimmed = body?.trim() ?? '';
  if (!trimmed && !file) {
    return { success: false, error: 'Add a message or attach a file' };
  }
  if (trimmed.length > 4000) {
    return { success: false, error: 'Message is too long' };
  }
  return { success: true, data: { body: trimmed || undefined, file } };
}

export const reviewReplySchema = z.object({
  landlordReply: z.string().trim().min(3, 'Reply must be at least 3 characters').max(2000, 'Reply is too long'),
});

export const complaintResponseSchema = z.object({
  body: z.string().trim().min(3, 'Response must be at least 3 characters').max(4000, 'Response is too long'),
});

export const vacancyUpdateSchema = z
  .object({
    totalRooms: z.coerce.number().int().min(1, 'At least 1 total room'),
    availableRooms: z.coerce.number().int().min(0, 'Cannot be negative'),
  })
  .superRefine((data, ctx) => {
    if (data.availableRooms > data.totalRooms) {
      ctx.addIssue({
        code: 'custom',
        message: 'Available cannot exceed total rooms',
        path: ['availableRooms'],
      });
    }
  });

export const verificationUploadSchema = z.object({
  cnicFront: z.custom((v) => v instanceof File, 'CNIC front is required'),
  cnicBack: z.custom((v) => v instanceof File, 'CNIC back is required'),
  ownershipProof: z.custom((v) => v == null || v instanceof File).optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
});

export const resetPasswordSchema = z.object({
  password: z.string().min(6, 'Password must be at least 6 characters').max(128, 'Password is too long'),
  confirmPassword: z.string().min(1, 'Confirm your password'),
}).superRefine((data, ctx) => {
  if (data.password !== data.confirmPassword) {
    ctx.addIssue({
      code: 'custom',
      message: 'Passwords do not match',
      path: ['confirmPassword'],
    });
  }
});

export const settingsAccountSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(191, 'Name is too long'),
  phone: z.string().trim().max(32, 'Phone is too long').optional().or(z.literal('')),
  businessName: z.string().trim().max(191, 'Business name is too long').optional().or(z.literal('')),
  city: z.string().trim().max(100, 'City is too long').optional().or(z.literal('')),
});

export default messageBodySchema;
