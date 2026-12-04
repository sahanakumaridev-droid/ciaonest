'use strict';

const { Router } = require('express');
const GeocodeController = require('./geocode.controller');
const authenticate = require('../../core/middleware/auth.middleware');
const authorize = require('../../core/middleware/rbac.middleware');
const { searchLimiter } = require('../../core/middleware/rate-limit.middleware');

const router = Router();

router.get(
  '/addresses',
  authenticate,
  authorize('LANDLORD', 'ADMIN'),
  searchLimiter,
  GeocodeController.searchAddresses,
);

module.exports = router;
