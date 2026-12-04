'use strict';

const { Router } = require('express');
const LeadsController = require('./leads.controller');
const authenticate = require('../../core/middleware/auth.middleware');
const { optionalAuthenticate } = require('../../core/middleware/auth.middleware');
const authorize = require('../../core/middleware/rbac.middleware');

const router = Router();

router.post('/', optionalAuthenticate, LeadsController.track);

router.get('/', authenticate, authorize('LANDLORD', 'ADMIN'), LeadsController.list);
router.get('/:id', authenticate, authorize('LANDLORD', 'ADMIN'), LeadsController.getById);
router.patch('/:id', authenticate, authorize('LANDLORD', 'ADMIN'), LeadsController.updateStatus);

module.exports = router;
