'use strict';

const { z } = require('zod');
const { validate } = require('../../core/helpers/validate.helper');
const { listQuerySchema } = require('../../core/validators/list.query.schema');

const bookingStatusEnum = z.enum([
  'INQUIRY_SENT',
  'VIEWING_SCHEDULED',
  'VIEWING_COMPLETED',
  'BOOKED',
  'CANCELLED',
]);

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const listBookingSchema = listQuerySchema.extend({
  status: bookingStatusEnum.optional(),
  propertyId: z.coerce.number().int().positive().optional(),
  studentId: z.coerce.number().int().positive().optional(),
});

const createBookingSchema = z.object({
  propertyId: z.coerce.number().int().positive(),
  note: z.string().max(2000).optional().nullable(),
  scheduledAt: z.coerce.date().optional().nullable(),
  label: z.string().max(191).optional().nullable(),
});

const updateBookingSchema = z.object({
  status: bookingStatusEnum.optional(),
  note: z.string().max(2000).optional().nullable(),
  scheduledAt: z.coerce.date().optional().nullable(),
  label: z.string().max(191).optional().nullable(),
});

const markBookedSchema = z.object({
  roomsBooked: z.coerce.number().int().min(1).max(50).optional(),
});

module.exports = {
  validate,
  idParamSchema,
  listBookingSchema,
  createBookingSchema,
  updateBookingSchema,
  markBookedSchema,
  bookingStatusEnum,
};
