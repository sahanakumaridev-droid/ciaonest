/**
 * ErrorTraits — mirrors backend `error.traits.js`.
 * Services throw these after catching axios errors; UI reads `.message` and `.code`.
 */

/** @typedef {{ path?: string, message: string }[]} ValidationDetail */

export class AppError extends Error {
  /**
   * @param {string} message
   * @param {number} [statusCode=500]
   * @param {string} [code='INTERNAL_ERROR']
   * @param {ValidationDetail|null} [details]
   */
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR', details = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(message, 404, 'NOT_FOUND');
    this.name = 'NotFoundError';
  }
}

export class ValidationError extends AppError {
  /** @param {string} [message] @param {ValidationDetail} [details] */
  constructor(message = 'Validation failed', details = []) {
    super(message, 422, 'VALIDATION_ERROR', details);
    this.name = 'ValidationError';
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required') {
    super(message, 401, 'UNAUTHORIZED');
    this.name = 'UnauthorizedError';
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Insufficient permissions') {
    super(message, 403, 'FORBIDDEN');
    this.name = 'ForbiddenError';
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Resource already exists', code = 'CONFLICT') {
    super(message, 409, code);
    this.name = 'ConflictError';
  }
}

export class BadRequestError extends AppError {
  constructor(message = 'Bad request', code = 'BAD_REQUEST', details = null) {
    super(message, 400, code, details);
    this.name = 'BadRequestError';
  }
}

export class NetworkError extends AppError {
  constructor(message = 'Network error. Check your connection.') {
    super(message, 0, 'NETWORK_ERROR');
    this.name = 'NetworkError';
  }
}

/**
 * Map axios / unknown errors to AppError (global error normalizer for the client).
 * @param {unknown} error
 * @returns {AppError}
 */
export function fromAxios(error) {
  if (error instanceof AppError) return error;

  if (error && typeof error === 'object' && 'response' in error) {
    const axiosError = /** @type {import('axios').AxiosError} */ (error);
    const status = axiosError.response?.status ?? 500;
    const body = axiosError.response?.data;

    if (body && typeof body === 'object' && body.success === false && body.error) {
      const { code = 'INTERNAL_ERROR', message = 'Request failed', details = null } = body.error;
      return new AppError(message, status, code, details);
    }

    if (status === 401) return new UnauthorizedError();
    if (status === 403) return new ForbiddenError();
    if (status === 404) return new NotFoundError();
    if (status === 422) return new ValidationError('Validation failed');
    if (status >= 400 && status < 500) return new BadRequestError(axiosError.message || 'Bad request');

    return new AppError(axiosError.message || 'Server error', status, 'INTERNAL_ERROR');
  }

  if (error && typeof error === 'object' && 'request' in error) {
    return new NetworkError();
  }

  if (error instanceof Error) {
    return new AppError(error.message, 500, 'INTERNAL_ERROR');
  }

  return new AppError('An unexpected error occurred', 500, 'INTERNAL_ERROR');
}

/** @param {unknown} error */
export function normalize(error) {
  return fromAxios(error);
}

/** @param {unknown} value */
export function isAppError(value) {
  return value instanceof AppError;
}

const ErrorTraits = {
  AppError,
  NotFoundError,
  ValidationError,
  UnauthorizedError,
  ForbiddenError,
  ConflictError,
  BadRequestError,
  NetworkError,
  fromAxios,
  normalize,
  isAppError,
};

export default ErrorTraits;
