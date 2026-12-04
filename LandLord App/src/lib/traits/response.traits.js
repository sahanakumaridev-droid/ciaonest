/**
 * ResponseTraits — mirrors backend `response.traits.js`.
 * Unwraps `{ success, data, meta?, message? }` envelopes from the API.
 */

import ErrorTraits, { AppError, ValidationError } from './error.traits.js';

/**
 * Assert success envelope and return `data`.
 * @template T
 * @param {unknown} body - Parsed JSON response body
 * @returns {T}
 */
function unwrap(body) {
  if (!body || typeof body !== 'object') {
    throw new AppError('Invalid response from server', 500, 'INVALID_RESPONSE');
  }

  const envelope = /** @type {{ success?: boolean, data?: T, error?: object, message?: string }} */ (body);

  if (envelope.success === false && envelope.error) {
    const err = /** @type {{ code?: string, message?: string, details?: unknown }} */ (envelope.error);
    throw new AppError(
      err.message ?? 'Request failed',
      400,
      err.code ?? 'INTERNAL_ERROR',
      err.details ?? null,
    );
  }

  if (envelope.success !== true) {
    throw new AppError('Unexpected response format', 500, 'INVALID_RESPONSE');
  }

  return /** @type {T} */ (envelope.data);
}

/**
 * Unwrap paginated list: `{ data: T[], meta }`.
 * @template T
 * @param {unknown} body
 * @returns {{ items: T[], meta: { total: number, page: number, limit: number, totalPages: number } }}
 */
function unwrapPaginated(body) {
  if (!body || typeof body !== 'object') {
    throw new AppError('Invalid response from server', 500, 'INVALID_RESPONSE');
  }

  const envelope = /** @type {{ success?: boolean, data?: T[], meta?: object, error?: object }} */ (body);

  if (envelope.success === false && envelope.error) {
    const err = /** @type {{ code?: string, message?: string, details?: unknown }} */ (envelope.error);
    if (err.code === 'VALIDATION_ERROR') {
      throw new ValidationError(err.message ?? 'Validation failed', err.details ?? []);
    }
    throw new AppError(err.message ?? 'Request failed', 400, err.code ?? 'INTERNAL_ERROR', err.details ?? null);
  }

  if (envelope.success !== true || !Array.isArray(envelope.data)) {
    throw new AppError('Unexpected paginated response', 500, 'INVALID_RESPONSE');
  }

  const meta = envelope.meta ?? { total: envelope.data.length, page: 1, limit: envelope.data.length, totalPages: 1 };

  return {
    items: envelope.data,
    meta: /** @type {{ total: number, page: number, limit: number, totalPages: number }} */ (meta),
  };
}

/**
 * Unwrap success with optional message (login, mutations).
 * @template T
 * @param {unknown} body
 * @returns {{ data: T, message: string|null }}
 */
function unwrapWithMessage(body) {
  if (!body || typeof body !== 'object') {
    throw new AppError('Invalid response from server', 500, 'INVALID_RESPONSE');
  }

  const envelope = /** @type {{ success?: boolean, data?: T, message?: string, error?: object }} */ (body);

  if (envelope.success === false) {
    return unwrap(body);
  }

  return {
    data: /** @type {T} */ (envelope.data),
    message: envelope.message ?? null,
  };
}

const ResponseTraits = {
  unwrap,
  unwrapPaginated,
  unwrapWithMessage,
};

export default ResponseTraits;
