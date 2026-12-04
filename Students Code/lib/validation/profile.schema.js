import { z } from 'zod';
import { BUDGET_MIN, BUDGET_MAX } from '../properties/searchConstants.js';

export const studentProfileSchema = z
  .object({
    fullName: z.string().trim().min(1, 'Full name is required').max(191, 'Name is too long'),
    phone: z.string().max(32, 'Phone is too long').optional().or(z.literal('')),
    universityId: z.string().optional().or(z.literal('')),
    program: z.string().max(191, 'Program is too long').optional().or(z.literal('')),
    year: z.string().optional().or(z.literal('')),
    city: z.string().max(100, 'City is too long').optional().or(z.literal('')),
    genderPreference: z.enum(['all', 'boys', 'girls', 'coed']),
    budgetMin: z.coerce.number().min(BUDGET_MIN).max(BUDGET_MAX),
    budgetMax: z.coerce.number().min(BUDGET_MIN).max(BUDGET_MAX),
  })
  .refine((data) => data.budgetMax >= data.budgetMin, {
    message: 'Maximum budget must be at least the minimum',
    path: ['budgetMax'],
  });

export default studentProfileSchema;
