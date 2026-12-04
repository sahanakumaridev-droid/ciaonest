'use strict';

/**
 * ResponseTraits — standard JSON envelopes for every API endpoint.
 *
 * Success:   { success: true, data, message? }
 * Paginated: { success: true, data: [], meta: { total, page, limit, totalPages } }
 * Error:     { success: false, error: { code, message, details? } }
 */

const ResponseTraits = {
  /**
   * @param {import('express').Response} res
   * @param {object|array|null} data
   * @param {string|null} [message]
   * @param {number} [statusCode=200]
   */
  success(res, data, message = null, statusCode = 200) {
    const body = { success: true, data };
    if (message) body.message = message;
    return res.status(statusCode).json(body);
  },

  /** 201 Created */
  created(res, data, message = 'Created successfully') {
    return ResponseTraits.success(res, data, message, 201);
  },

  /**
   * Paginated list (listing pages — use when ?paginated=true).
   * @param {import('express').Response} res
   * @param {object[]} data
   * @param {{ total: number, page: number, limit: number, totalPages: number }} pagination
   * @param {string|null} [message]
   */
  paginated(res, data, pagination, message = null) {
    const meta = {
      total: pagination.total,
      page: pagination.page,
      limit: pagination.limit,
      totalPages: pagination.totalPages,
    };
    for (const key of Object.keys(pagination)) {
      if (!(key in meta)) meta[key] = pagination[key];
    }
    const body = { success: true, data, meta };
    if (message) body.message = message;
    return res.status(200).json(body);
  },

  /** 204 No Content (e.g. DELETE) */
  noContent(res) {
    return res.status(204).send();
  },

  /**
   * Error envelope — used by error middleware and optional direct controller use.
   */
  error(res, statusCode, code, message, details = null) {
    const body = {
      success: false,
      error: { code, message },
    };
    if (details !== null) body.error.details = details;
    return res.status(statusCode).json(body);
  },
};

module.exports = ResponseTraits;
