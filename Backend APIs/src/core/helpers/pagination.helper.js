'use strict';

/** Default page size for listing endpoints */
const DEFAULT_LIMIT = 50;

/** Maximum allowed page size (per product requirement) */
const MAX_LIMIT = 1000;

/**
 * Parse standard list query params from req.query.
 *
 * @param {object} query - req.query
 * @returns {{
 *   paginated: boolean,
 *   page: number,
 *   limit: number,
 *   skip: number,
 * }}
 */
function parsePagination(query = {}) {
  const paginated = query.paginated !== 'false';
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(
    MAX_LIMIT,
    Math.max(1, parseInt(query.limit, 10) || DEFAULT_LIMIT),
  );
  const skip = (page - 1) * limit;

  return { paginated, page, limit, skip };
}

/**
 * Build pagination meta for ResponseTraits.paginated().
 *
 * @param {number} total
 * @param {number} page
 * @param {number} limit
 */
function buildPaginationMeta(total, page, limit) {
  return {
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit) || 1,
  };
}

module.exports = {
  DEFAULT_LIMIT,
  MAX_LIMIT,
  parsePagination,
  buildPaginationMeta,
};
