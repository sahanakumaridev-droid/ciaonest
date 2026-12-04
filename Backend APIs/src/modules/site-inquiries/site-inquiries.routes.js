'use strict';

const { Router } = require('express');
const SiteInquiriesController = require('./site-inquiries.controller');
const authenticate = require('../../core/middleware/auth.middleware');
const authorize = require('../../core/middleware/rbac.middleware');

const router = Router();

/** Public — student marketing forms */
router.post('/', SiteInquiriesController.create);

router.use(authenticate, authorize('ADMIN'));

router.get('/', SiteInquiriesController.list);
router.get('/:id', SiteInquiriesController.getById);
router.patch('/:id', SiteInquiriesController.updateStatus);

module.exports = router;
