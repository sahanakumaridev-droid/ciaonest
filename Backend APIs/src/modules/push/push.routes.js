'use strict';

const { Router } = require('express');
const PushController = require('./push.controller');
const authenticate = require('../../core/middleware/auth.middleware');
const authorize = require('../../core/middleware/rbac.middleware');

const router = Router();

router.get('/vapid-public-key', PushController.getVapidPublicKey);

router.post('/subscribe', authenticate, authorize('LANDLORD', 'STUDENT'), PushController.subscribe);
router.post('/unsubscribe', authenticate, authorize('LANDLORD', 'STUDENT'), PushController.unsubscribe);

module.exports = router;
