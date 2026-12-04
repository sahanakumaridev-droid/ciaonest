'use strict';

const { Router } = require('express');
const AiController = require('./ai.controller');
const authenticate = require('../../core/middleware/auth.middleware');
const authorize = require('../../core/middleware/rbac.middleware');
const requireVerifiedLandlord = require('../../core/middleware/landlord-verified.middleware');
const { searchLimiter } = require('../../core/middleware/rate-limit.middleware');

const router = Router();

router.post(
  '/listings/organize',
  authenticate,
  authorize('LANDLORD'),
  requireVerifiedLandlord,
  searchLimiter,
  AiController.organizeListing,
);

router.post('/recommendations', searchLimiter, AiController.recommend);
router.post('/chat', searchLimiter, AiController.chat);

module.exports = router;
