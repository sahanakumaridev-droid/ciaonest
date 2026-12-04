'use strict';

const { z } = require('zod');
const { validate } = require('../../core/helpers/validate.helper');
const { listQuerySchema } = require('../../core/validators/list.query.schema');
const { plainTextFromHtml } = require('../../core/helpers/rich-text.helper');

const descriptionSchema = z
  .string()
  .max(20000)
  .refine((v) => plainTextFromHtml(v).length >= 10, 'Description must be at least 10 characters')
  .refine((v) => plainTextFromHtml(v).length <= 5000, 'Description is too long');

const propertyTypeEnum = z.enum([
  'HOSTEL', 'SHARED_ROOM', 'PRIVATE_ROOM', 'APARTMENT', 'PORTION', 'STUDIO', 'HOUSE', 'ROOM',
]);

const genderTypeEnum = z.enum(['MALE', 'FEMALE', 'MIXED']);

const occupancyStatusEnum = z.enum(['AVAILABLE', 'ALMOST_FULL', 'FULLY_OCCUPIED']);

const listingStatusEnum = z.enum([
  'DRAFT', 'PENDING', 'ACTIVE', 'REJECTED', 'ARCHIVED', 'FEATURED', 'REPORTED',
]);

const amenityEnum = z.enum([
  'WIFI', 'LAUNDRY', 'MESS', 'AC', 'PARKING', 'GENERATOR', 'SECURITY', 'STUDY_AREA',
]);

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const slugParamSchema = z.object({
  slug: z.string().min(1).max(255),
});

const mediaIdParamSchema = idParamSchema.extend({
  mediaId: z.coerce.number().int().positive(),
});

const listPropertySchema = listQuerySchema.extend({
  status: z.string().optional(),
  city: z.string().optional(),
  area: z.string().optional(),
  propertyType: propertyTypeEnum.optional(),
  genderType: genderTypeEnum.optional(),
  universityId: z.coerce.number().int().positive().optional(),
  landlordId: z.coerce.number().int().positive().optional(),
  isFeatured: z.enum(['true', 'false']).optional(),
  minRent: z.coerce.number().min(0).optional(),
  maxRent: z.coerce.number().min(0).optional(),
  submittedFrom: z.string().max(32).optional(),
  submittedTo: z.string().max(32).optional(),
});

const createPropertySchema = z.object({
  title: z.string().min(3).max(255),
  slug: z.string().min(1).max(255).optional(),
  description: descriptionSchema,
  propertyType: propertyTypeEnum,
  genderType: genderTypeEnum,
  city: z.string().min(1).max(100),
  area: z.string().min(1).max(191),
  address: z.string().max(512).optional().nullable(),
  nearestUniversity: z.string().max(255).optional().nullable(),
  universityId: z.coerce.number().int().positive().optional().nullable(),
  universityIds: z.array(z.coerce.number().int().positive()).max(20).optional(),
  distanceKm: z.coerce.number().min(0).optional().nullable(),
  monthlyRent: z.coerce.number().positive(),
  securityDeposit: z.coerce.number().min(0).optional().nullable(),
  totalRooms: z.coerce.number().int().min(1).optional().default(1),
  availableRooms: z.coerce.number().int().min(0).optional(),
  occupancyStatus: occupancyStatusEnum.optional(),
  latitude: z.coerce.number().optional().nullable(),
  longitude: z.coerce.number().optional().nullable(),
  amenities: z.array(amenityEnum).optional().default([]),
  customAmenities: z
    .array(z.string().trim().min(1).max(50))
    .max(15)
    .optional()
    .default([]),
});

const updatePropertySchema = createPropertySchema.partial();

const rejectPropertySchema = z.object({
  rejectionReason: z.string().min(3).max(2000),
});

const featurePropertySchema = z.object({
  isFeatured: z.boolean(),
});

const reportPropertySchema = z.object({
  reason: z.string().min(3).max(500),
});

const reportStudentParamSchema = idParamSchema.extend({
  studentId: z.coerce.number().int().positive(),
});

const analyticsQuerySchema = z.object({
  days: z.coerce.number().int().min(1).max(365).optional().default(30),
});

const reorderMediaSchema = z.object({
  mediaIds: z.array(z.coerce.number().int().positive()).min(1),
  type: z.enum(['IMAGE', 'VIDEO']).optional().default('IMAGE'),
});

module.exports = {
  validate,
  idParamSchema,
  slugParamSchema,
  mediaIdParamSchema,
  listPropertySchema,
  createPropertySchema,
  updatePropertySchema,
  rejectPropertySchema,
  featurePropertySchema,
  reportPropertySchema,
  reportStudentParamSchema,
  analyticsQuerySchema,
  reorderMediaSchema,
  listingStatusEnum,
};
