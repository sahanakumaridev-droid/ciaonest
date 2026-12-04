'use strict';

const { Router } = require('express');
const ComplaintsController = require('./complaints.controller');
const authenticate = require('../../core/middleware/auth.middleware');
const authorize = require('../../core/middleware/rbac.middleware');

const router = Router();

router.get(
  '/',
  authenticate,
  authorize('STUDENT', 'LANDLORD', 'ADMIN'),
  ComplaintsController.list,
);

router.post(
  '/',
  authenticate,
  authorize('STUDENT', 'LANDLORD'),
  ComplaintsController.create,
);

router.get(
  '/:id',
  authenticate,
  authorize('STUDENT', 'LANDLORD', 'ADMIN'),
  ComplaintsController.getById,
);

router.patch('/:id', authenticate, authorize('ADMIN'), ComplaintsController.update);

router.post(
  '/:id/responses',
  authenticate,
  authorize('STUDENT', 'LANDLORD', 'ADMIN'),
  ComplaintsController.addResponse,
);

module.exports = router;
