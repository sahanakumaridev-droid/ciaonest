'use strict';

const { z } = require('zod');
const { validate } = require('../../core/helpers/validate.helper');
const { listQuerySchema } = require('../../core/validators/list.query.schema');

const threadIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const listThreadSchema = listQuerySchema.extend({
  propertyId: z.coerce.number().int().positive().optional(),
  search: z.string().max(100).optional(),
});

const createThreadSchema = z.object({
  propertyId: z.coerce.number().int().positive(),
  body: z.string().min(1).max(5000).optional(),
});

const openThreadSchema = z.object({
  propertyId: z.coerce.number().int().positive(),
  studentId: z.coerce.number().int().positive(),
});

const sendMessageSchema = z.object({
  body: z.string().max(5000).optional(),
}).superRefine((data, ctx) => {
  const body = data.body?.trim() ?? '';
  if (!body) {
    ctx.addIssue({
      code: 'custom',
      message: 'Message body or attachment is required',
      path: ['body'],
    });
  }
});

/** Multipart send — body optional when a file is uploaded separately */
const sendMessageMultipartSchema = z.object({
  body: z.string().max(5000).optional(),
});

module.exports = {
  validate,
  threadIdParamSchema,
  listThreadSchema,
  createThreadSchema,
  openThreadSchema,
  sendMessageSchema,
  sendMessageMultipartSchema,
};
