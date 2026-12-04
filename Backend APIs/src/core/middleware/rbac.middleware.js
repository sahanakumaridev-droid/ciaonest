'use strict';

const { ForbiddenError } = require('../traits/error.traits');

/**
 * Restrict route to one or more UserRole values.
 * Must run after authenticate middleware.
 *
 * @param {...string} allowedRoles - e.g. 'ADMIN', 'LANDLORD'
 */
function authorize(...allowedRoles) {
  return (req, _res, next) => {
    try {
      if (!req.userRole) {
        throw new ForbiddenError('Authentication required');
      }
      if (!allowedRoles.includes(req.userRole)) {
        throw new ForbiddenError('Insufficient permissions');
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}

module.exports = authorize;
