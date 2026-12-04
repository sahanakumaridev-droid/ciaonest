'use strict';

const { z } = require('zod');
const { validate } = require('../../core/helpers/validate.helper');

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const listLedgerSchema = z.object({
  status: z.enum(['PAID', 'PENDING', 'DUE_SOON', 'OVERDUE', 'ALL']).optional().default('ALL'),
  isActive: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
  search: z.string().max(191).optional(),
});

const createLedgerSchema = z.object({
  landlordId: z.coerce.number().int().positive(),
  agreedAmount: z.coerce.number().positive(),
  nextDueDate: z.coerce.date(),
  notes: z.string().max(2000).optional().nullable(),
});

const updateLedgerSchema = z.object({
  agreedAmount: z.coerce.number().positive().optional(),
  nextDueDate: z.coerce.date().optional(),
  notes: z.string().max(2000).optional().nullable(),
  isActive: z.boolean().optional(),
});

const paymentReceivedSchema = z.object({
  amount: z.coerce.number().positive().optional(),
  paidAt: z.coerce.date().optional(),
  notes: z.string().max(2000).optional().nullable(),
});

const rejectPaymentProofSchema = z.object({
  reviewNotes: z.string().max(2000).optional().nullable(),
});

module.exports = {
  validate,
  idParamSchema,
  listLedgerSchema,
  createLedgerSchema,
  updateLedgerSchema,
  paymentReceivedSchema,
  rejectPaymentProofSchema,
};
