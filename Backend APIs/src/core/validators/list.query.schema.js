'use strict';

const { z } = require('zod');
const { MAX_LIMIT, DEFAULT_LIMIT } = require('../helpers/pagination.helper');

/**
 * Shared query schema for list endpoints.
 * - paginated=true  → ResponseTraits.paginated (default)
 * - paginated=false → ResponseTraits.success (flat array, for selects)
 */
const listQuerySchema = z.object({
  search: z.string().optional(),
  paginated: z.enum(['true', 'false']).optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(MAX_LIMIT).optional().default(DEFAULT_LIMIT),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

module.exports = { listQuerySchema };
