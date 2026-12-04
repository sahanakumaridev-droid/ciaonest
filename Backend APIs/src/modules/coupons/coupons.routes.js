'use strict';

const { Router } = require('express');
const CouponsController = require('./coupons.controller');
const authenticate = require('../../core/middleware/auth.middleware');
const { optionalAuthenticate } = require('../../core/middleware/auth.middleware');
const authorize = require('../../core/middleware/rbac.middleware');

const router = Router();

router.post('/validate', optionalAuthenticate, CouponsController.validateCode);

router.get('/', optionalAuthenticate, CouponsController.list);
router.post('/', authenticate, authorize('ADMIN'), CouponsController.create);

router.get('/:id', optionalAuthenticate, CouponsController.getById);
router.patch('/:id', authenticate, authorize('ADMIN'), CouponsController.update);
router.post('/:id/redeem', authenticate, authorize('STUDENT'), CouponsController.redeem);

module.exports = router;
