'use strict';

const { Router } = require('express');
const ReferralsController = require('./referrals.controller');
const authenticate = require('../../core/middleware/auth.middleware');
const authorize = require('../../core/middleware/rbac.middleware');

const router = Router();

router.get('/me', authenticate, authorize('STUDENT'), ReferralsController.getMe);
router.post('/invite', authenticate, authorize('STUDENT'), ReferralsController.invite);
router.get('/', authenticate, authorize('ADMIN'), ReferralsController.list);

module.exports = router;
