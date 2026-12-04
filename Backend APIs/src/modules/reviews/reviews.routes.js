'use strict';

const { Router } = require('express');
const ReviewsController = require('./reviews.controller');
const authenticate = require('../../core/middleware/auth.middleware');
const { optionalAuthenticate } = require('../../core/middleware/auth.middleware');
const authorize = require('../../core/middleware/rbac.middleware');

const router = Router();

router.get('/', optionalAuthenticate, ReviewsController.list);

router.post('/', authenticate, authorize('STUDENT'), ReviewsController.create);

router.get('/:id', optionalAuthenticate, ReviewsController.getById);

router.patch('/:id/reply', authenticate, authorize('LANDLORD'), ReviewsController.reply);

router.delete('/:id', authenticate, authorize('ADMIN'), ReviewsController.remove);

router.post('/:id/approve', authenticate, authorize('ADMIN'), ReviewsController.approve);
router.post('/:id/reject', authenticate, authorize('ADMIN'), ReviewsController.reject);
router.patch('/:id/flag', authenticate, authorize('ADMIN'), ReviewsController.flag);

module.exports = router;
