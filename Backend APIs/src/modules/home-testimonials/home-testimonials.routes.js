'use strict';

const { Router } = require('express');
const HomeTestimonialsController = require('./home-testimonials.controller');
const authenticate = require('../../core/middleware/auth.middleware');
const authorize = require('../../core/middleware/rbac.middleware');
const { uploadHomeTestimonialAvatar } = require('../../uploads/reference.multer');

const router = Router();

router.get('/', HomeTestimonialsController.list);
router.get('/:id', HomeTestimonialsController.getById);

router.post('/', authenticate, authorize('ADMIN'), HomeTestimonialsController.create);
router.patch('/:id', authenticate, authorize('ADMIN'), HomeTestimonialsController.update);
router.delete('/:id', authenticate, authorize('ADMIN'), HomeTestimonialsController.remove);
router.post(
  '/:id/avatar',
  authenticate,
  authorize('ADMIN'),
  uploadHomeTestimonialAvatar,
  HomeTestimonialsController.uploadAvatar,
);

module.exports = router;
