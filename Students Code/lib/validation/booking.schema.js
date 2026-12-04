import { z } from 'zod';

export const createBookingSchema = z.object({
  note: z
    .string()
    .trim()
    .max(2000, 'Note is too long')
    .optional()
    .or(z.literal('')),
  scheduledAt: z.string().optional().or(z.literal('')),
});

export default createBookingSchema;
