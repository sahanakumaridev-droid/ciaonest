'use strict';

const logger = require('../../config/logger');
const { AppError } = require('../traits/error.traits');
const ResponseTraits = require('../traits/response.traits');

/**
 * Global error handler — must be registered last in app.js.
 * Maps AppError, Prisma, Zod, and JWT errors to ResponseTraits.error().
 */
function errorMiddleware(err, req, res, _next) {
  const logCtx = {
    requestId: req.requestId,
    method: req.method,
    url: req.originalUrl,
    userId: req.userId ?? null,
  };

  if (err.isOperational) {
    if (err.statusCode >= 500) {
      logger.error('Operational server error', { ...logCtx, error: err.message, stack: err.stack });
    } else {
      logger.warn('Client error', { ...logCtx, code: err.code, error: err.message });
    }
    return ResponseTraits.error(res, err.statusCode, err.code, err.message, err.details);
  }

  if (err.code === 'P2002') {
    const fields = err.meta?.target ?? 'field';
    return ResponseTraits.error(res, 409, 'CONFLICT', `Duplicate value on: ${fields}`);
  }
  if (err.code === 'P2025') {
    return ResponseTraits.error(res, 404, 'NOT_FOUND', 'Record not found');
  }
  if (err.code === 'P2003') {
    return ResponseTraits.error(res, 400, 'FOREIGN_KEY_VIOLATION', 'Referenced record does not exist');
  }

  if (err.name === 'PrismaClientValidationError') {
    logger.error('Prisma validation error', { ...logCtx, error: err.message });
    const message =
      process.env.NODE_ENV === 'production'
        ? 'A database error occurred. Please try again.'
        : 'Database schema is out of sync. Restart the API after running `npx prisma generate`.';
    return ResponseTraits.error(res, 500, 'DATABASE_ERROR', message);
  }

  if (err.name === 'ZodError') {
    const issues = err.issues?.map((e) => ({
      path: e.path.join('.'),
      message: e.message,
    })) ?? [];
    return ResponseTraits.error(res, 422, 'VALIDATION_ERROR', 'Validation failed', issues);
  }

  if (err.name === 'ValidationError' && err.isOperational !== false) {
    return ResponseTraits.error(res, 422, 'VALIDATION_ERROR', err.message, err.details);
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return ResponseTraits.error(res, 401, 'UNAUTHORIZED', 'Invalid or expired token');
  }

  if (err.message?.startsWith('CORS:')) {
    return ResponseTraits.error(res, 403, 'CORS_BLOCKED', err.message);
  }

  logger.error('Unhandled error', { ...logCtx, error: err.message, stack: err.stack });

  let message = 'An unexpected error occurred';
  if (process.env.NODE_ENV !== 'production') {
    const raw = err.message ?? '';
    if (raw.includes('Invalid `') || raw.length > 240) {
      message = 'An unexpected server error occurred. Check API logs for details.';
    } else {
      message = raw;
    }
  }

  return ResponseTraits.error(res, 500, 'INTERNAL_ERROR', message);
}

module.exports = errorMiddleware;
