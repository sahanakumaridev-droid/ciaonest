import { z } from 'zod';
import { plainTextFromHtml } from '../html/richText';

/** @param {unknown} v */
function toNumber(v) {
  if (v === '' || v == null || v === undefined) return NaN;
  return Number(v);
}

export const listingFormSchema = z
  .object({
    title: z.string().min(1, 'Title is required').max(191, 'Title is too long'),
    description: z
      .string()
      .max(20000, 'Description is too long')
      .refine((v) => plainTextFromHtml(v).length >= 20, 'Description must be at least 20 characters')
      .refine((v) => plainTextFromHtml(v).length <= 5000, 'Description is too long'),
    city: z.string().min(1, 'City is required'),
    area: z.string().min(1, 'Area is required').max(100, 'Area is too long'),
    universityId: z
      .array(z.union([z.string(), z.number()]))
      .min(1, 'Select at least one nearby university')
      .refine(
        (ids) => ids.every((v) => v !== '' && v != null && !Number.isNaN(Number(v)) && Number(v) > 0),
        'Select at least one nearby university',
      ),
    address: z.string().min(5, 'Enter the building / street address').max(512, 'Address is too long'),
    latitude: z.union([z.string(), z.number()]).optional(),
    longitude: z.union([z.string(), z.number()]).optional(),
    type: z.string().min(1, 'Property type is required'),
    gender: z.string().min(1, 'Gender is required'),
    rent: z.union([z.string(), z.number()]).refine(
      (v) => v !== '' && v != null && !Number.isNaN(Number(v)) && Number(v) > 0,
      'Monthly rent is required',
    ),
    deposit: z.union([z.string(), z.number()]).optional(),
    totalRooms: z.union([z.string(), z.number()]).refine(
      (v) => v !== '' && Number(v) >= 1,
      'At least 1 total room',
    ),
    availableRooms: z.union([z.string(), z.number()]).refine(
      (v) => v !== '' && !Number.isNaN(Number(v)) && Number(v) >= 0,
      'Available rooms is required',
    ),
    facilities: z
      .array(z.string().trim().min(1).max(50))
      .max(35)
      .default([]),
  })
  .superRefine((data, ctx) => {
    const total = Number(data.totalRooms);
    const available = Number(data.availableRooms);
    if (!Number.isNaN(total) && !Number.isNaN(available) && available > total) {
      ctx.addIssue({
        code: 'custom',
        message: 'Available rooms cannot exceed total rooms',
        path: ['availableRooms'],
      });
    }
    if (data.deposit !== '' && data.deposit != null) {
      const dep = Number(data.deposit);
      if (Number.isNaN(dep) || dep < 0) {
        ctx.addIssue({
          code: 'custom',
          message: 'Enter a valid deposit amount',
          path: ['deposit'],
        });
      }
    }

    const lat = toNumber(data.latitude);
    const lng = toNumber(data.longitude);
    if (Number.isNaN(lat) || lat < -90 || lat > 90) {
      ctx.addIssue({
        code: 'custom',
        message: 'Pin the property on the map',
        path: ['latitude'],
      });
    }
    if (Number.isNaN(lng) || lng < -180 || lng > 180) {
      ctx.addIssue({
        code: 'custom',
        message: 'Pin the property on the map',
        path: ['longitude'],
      });
    }
  });

export const listingStepFields = {
  1: ['title', 'description', 'city', 'area', 'universityId', 'type', 'gender'],
  2: ['address', 'latitude', 'longitude'],
  3: ['rent', 'deposit', 'totalRooms', 'availableRooms'],
  4: ['facilities'],
  5: [],
};

export const listingFormDefaults = {
  title: '',
  description: '',
  city: '',
  area: '',
  universityId: [],
  address: '',
  latitude: '',
  longitude: '',
  type: 'Shared Room',
  gender: 'Mixed',
  rent: '',
  deposit: '',
  totalRooms: '4',
  availableRooms: '2',
  facilities: ['WiFi', 'Mess / Meal Service'],
};

export default listingFormSchema;
