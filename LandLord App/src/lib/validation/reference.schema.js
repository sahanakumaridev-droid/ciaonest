import { z } from 'zod';

export const landlordAreaSchema = z.object({
  name: z.string().trim().min(1, 'Area name is required').max(191, 'Name is too long'),
});

export const landlordUniversitySchema = z.object({
  name: z.string().trim().min(1, 'University name is required').max(255, 'Name is too long'),
  shortName: z.string().trim().max(64, 'Short name is too long').optional().or(z.literal('')),
});
