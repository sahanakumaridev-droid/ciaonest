import { z } from 'zod';

const hexColor = z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Use a hex color like #1B3A5C');

export const signInSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required').min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
});

export const resetPasswordSchema = z
  .object({
    password: z.string().min(6, 'Password must be at least 6 characters').max(128),
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const settingsAccountSchema = z.object({
  name: z.string().trim().min(2, 'Display name is required').max(191, 'Name is too long'),
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
});

export const jobCreateSchema = z.object({
  title: z.string().trim().min(1, 'Job title is required').max(255, 'Title is too long'),
  company: z.string().trim().min(1, 'Company is required').max(191, 'Company name is too long'),
  type: z.string().min(1, 'Select a job type'),
  description: z.string().trim().min(10, 'Description must be at least 10 characters'),
  universityId: z.string().optional(),
  city: z.string().min(1, 'Location is required'),
  stipend: z.string().optional(),
  deadline: z.string().optional(),
  requirements: z.string().optional(),
});

export const couponCreateSchema = z
  .object({
    code: z.string().trim().min(1, 'Coupon code is required').max(64, 'Code is too long'),
    type: z.enum(['flat', 'percentage', 'university']),
    discount: z.string().min(1, 'Discount value is required'),
    universityId: z.string().optional(),
    start: z.string().min(1, 'Start date is required'),
    expiry: z.string().min(1, 'Expiry date is required'),
    usageLimit: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    const discountValue = Number(data.discount);
    if (!Number.isFinite(discountValue) || discountValue <= 0) {
      ctx.addIssue({ code: 'custom', message: 'Enter a valid discount value', path: ['discount'] });
    }
    if (data.type === 'university' && !data.universityId) {
      ctx.addIssue({ code: 'custom', message: 'Select a university', path: ['universityId'] });
    }
    if (data.start && data.expiry && data.start > data.expiry) {
      ctx.addIssue({ code: 'custom', message: 'Expiry must be after start date', path: ['expiry'] });
    }
  });

export const cityReferenceSchema = z.object({
  name: z.string().trim().min(1, 'City name is required').max(100, 'Name is too long'),
  isActive: z.boolean(),
});

export const areaReferenceSchema = z.object({
  name: z.string().trim().min(1, 'Area name is required').max(191, 'Name is too long'),
  slug: z.string().trim().min(1, 'Slug is required').max(191, 'Slug is too long'),
  description: z.string().max(5000).optional(),
  sortOrder: z.coerce.number().int().min(0),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
  universityIds: z.array(z.coerce.number().int().positive()),
});

export const homeTestimonialReferenceSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(191),
  universityLabel: z.string().trim().min(1, 'University is required').max(191),
  body: z.string().trim().min(1, 'Review text is required').max(5000),
  rating: z.coerce.number().int().min(1).max(5),
  isActive: z.boolean(),
});

export const complaintResponseSchema = z.object({
  body: z.string().trim().min(3, 'Response must be at least 3 characters').max(4000),
  isInternal: z.boolean().optional().default(false),
});

export const opportunityCreateSchema = z.object({
  title: z.string().trim().min(3, 'Title is required').max(255),
  category: z.string().min(1, 'Select a category'),
  summary: z.string().trim().min(10, 'Summary must be at least 10 characters').max(500),
  description: z.string().trim().min(10, 'Description must be at least 10 characters'),
  provider: z.string().max(191).optional(),
  externalUrl: z.union([z.literal(''), z.string().url('Enter a valid URL')]).optional(),
  universityId: z.string().optional(),
  city: z.string().optional(),
  tags: z.string().optional(),
  isPinned: z.boolean().optional(),
  startsAt: z.string().optional(),
  expiresAt: z.string().optional(),
  sortOrder: z.string().optional(),
});

export const blogCreateSchema = z.object({
  title: z.string().trim().min(3, 'Title is required').max(255),
  slug: z.string().max(255).optional(),
  category: z.string().max(100).optional(),
  excerpt: z.string().trim().min(10, 'Excerpt must be at least 10 characters').max(500),
  content: z.string().trim().min(10, 'Content must be at least 10 characters'),
  tags: z.string().optional(),
  isFeatured: z.boolean().optional(),
  metaTitle: z.string().max(255).optional(),
  metaDescription: z.string().max(500).optional(),
  metaKeywords: z.string().max(500).optional(),
  ogTitle: z.string().max(255).optional(),
  ogDescription: z.string().max(500).optional(),
  structuredData: z
    .string()
    .optional()
    .refine((v) => {
      if (!v?.trim()) return true;
      try {
        const parsed = JSON.parse(v);
        return parsed && typeof parsed === 'object' && !Array.isArray(parsed);
      } catch {
        return false;
      }
    }, 'Must be a valid JSON object'),
  robotsIndex: z.boolean().optional(),
  robotsFollow: z.boolean().optional(),
});

export const adminNotificationPrefsSchema = z.object({
  listings: z.boolean(),
  landlords: z.boolean(),
  complaints: z.boolean(),
  reviews: z.boolean(),
  jobs: z.boolean(),
  email: z.boolean(),
});

export const universityReferenceSchema = z.object({
  name: z.string().trim().min(1, 'Full name is required').max(255),
  shortName: z.string().max(64).optional(),
  slug: z.string().trim().min(1, 'Slug is required').max(191),
  cityId: z.coerce.number().int().positive('Select a city'),
  sortOrder: z.coerce.number().int().min(0),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
  accentColor: hexColor,
  accentColorAuto: z.boolean(),
  areaIds: z.array(z.coerce.number().int().positive()),
});
