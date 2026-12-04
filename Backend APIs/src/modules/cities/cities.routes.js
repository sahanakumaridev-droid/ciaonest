'use strict';

const { Router } = require('express');
const CitiesController = require('./cities.controller');
const authenticate = require('../../core/middleware/auth.middleware');
const authorize = require('../../core/middleware/rbac.middleware');
const { uploadCityThumbnail } = require('../../uploads/reference.multer');

const router = Router();

// Public read
router.get('/', CitiesController.list);
router.get('/:id', CitiesController.getById);

// Admin write
router.post('/', authenticate, authorize('ADMIN'), CitiesController.create);
router.patch('/:id', authenticate, authorize('ADMIN'), CitiesController.update);
router.delete('/:id', authenticate, authorize('ADMIN'), CitiesController.remove);
router.post(
  '/:id/thumbnail',
  authenticate,
  authorize('ADMIN'),
  uploadCityThumbnail,
  CitiesController.uploadThumbnail,
);

module.exports = router;
