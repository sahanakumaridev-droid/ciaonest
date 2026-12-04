'use strict';

const jwt = require('jsonwebtoken');
const redis = require('../../config/redis');
const { UnauthorizedError } = require('../traits/error.traits');

/**
 * Verify Bearer access JWT and attach req.user / req.userId / req.userRole.
 */
async function authenticate(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedError('No token provided');
    }

    const token = authHeader.slice(7);

    // Fail open if Redis is down — do not turn infra blips into 401s.
    try {
      const blacklisted = await redis.get(`blacklist:at:${token}`);
      if (blacklisted) {
        throw new UnauthorizedError('Token has been revoked');
      }
    } catch (redisErr) {
      if (redisErr instanceof UnauthorizedError) throw redisErr;
      // ignore redis outage for blacklist checks
    }

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        throw new UnauthorizedError('Token expired');
      }
      throw new UnauthorizedError('Invalid token');
    }

    req.user = payload;
    req.userId = payload.id;
    req.userRole = payload.role;

    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Attach user context when a valid Bearer token is present; otherwise continue as guest.
 */
async function optionalAuthenticate(req, _res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return next();
  }

  try {
    const token = authHeader.slice(7);
    try {
      const blacklisted = await redis.get(`blacklist:at:${token}`);
      if (blacklisted) return next();
    } catch {
      // Redis down — continue verifying JWT
    }

    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    req.user = payload;
    req.userId = payload.id;
    req.userRole = payload.role;
  } catch {
    // Invalid token on public routes — treat as guest
  }
  next();
}

module.exports = authenticate;
module.exports.optionalAuthenticate = optionalAuthenticate;
