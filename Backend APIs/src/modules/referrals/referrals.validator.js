'use strict';

const { z } = require('zod');
const { validate } = require('../../core/helpers/validate.helper');
const { listQuerySchema } = require('../../core/validators/list.query.schema');

const listReferralSchema = listQuerySchema.extend({
  referrerId: z.coerce.number().int().positive().optional(),
  code: z.string().max(32).optional(),
});

const inviteSchema = z.object({
  referredEmail: z.string().email().max(191),
});

module.exports = {
  validate,
  listReferralSchema,
  inviteSchema,
};
