'use strict';

const { ValidationError } = require('../traits/error.traits');

/**
 * Validate input with a Zod schema; throws ValidationError on failure.
 *
 * @param {import('zod').ZodSchema} schema
 * @param {unknown} data
 * @returns {object} Parsed data
 */
function validate(schema, data) {
  const result = schema.safeParse(data);
  if (!result.success) {
    const issues = result.error.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));
    throw new ValidationError('Validation failed', issues);
  }
  return result.data;
}

module.exports = { validate };
