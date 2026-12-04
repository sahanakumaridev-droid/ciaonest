'use strict';

const { z } = require('zod');
const { validate } = require('../../core/helpers/validate.helper');
const { listQuerySchema } = require('../../core/validators/list.query.schema');

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const listNotificationSchema = listQuerySchema.extend({
  unreadOnly: z.enum(['true', 'false']).optional(),
});

module.exports = {
  validate,
  idParamSchema,
  listNotificationSchema,
};
