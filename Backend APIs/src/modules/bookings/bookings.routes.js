'use strict';

const { Router } = require('express');
const BookingsController = require('./bookings.controller');
const authenticate = require('../../core/middleware/auth.middleware');
const authorize = require('../../core/middleware/rbac.middleware');

const router = Router();

router.post('/', authenticate, authorize('STUDENT'), BookingsController.create);

router.get(
  '/',
  authenticate,
  authorize('STUDENT', 'LANDLORD', 'ADMIN'),
  BookingsController.list,
);

router.get(
  '/:id',
  authenticate,
  authorize('STUDENT', 'LANDLORD', 'ADMIN'),
  BookingsController.getById,
);

router.patch(
  '/:id',
  authenticate,
  authorize('STUDENT', 'LANDLORD', 'ADMIN'),
  BookingsController.update,
);

router.post(
  '/:id/mark-booked',
  authenticate,
  authorize('LANDLORD'),
  BookingsController.markBooked,
);

module.exports = router;
