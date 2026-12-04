'use strict';

const { Router } = require('express');
const UniversitiesController = require('./universities.controller');
const authenticate = require('../../core/middleware/auth.middleware');
const authorize = require('../../core/middleware/rbac.middleware');
const {
  uploadUniversityLogo,
  uploadUniversityThumbnail,
} = require('../../uploads/reference.multer');

const router = Router();

router.get('/', UniversitiesController.list);
router.get('/:id', UniversitiesController.getById);

router.post('/', authenticate, authorize('ADMIN', 'LANDLORD'), UniversitiesController.create);
router.patch('/:id', authenticate, authorize('ADMIN'), UniversitiesController.update);
router.delete('/:id', authenticate, authorize('ADMIN'), UniversitiesController.remove);
router.post(
  '/:id/logo',
  authenticate,
  authorize('ADMIN'),
  uploadUniversityLogo,
  UniversitiesController.uploadLogo,
);
router.post(
  '/:id/thumbnail',
  authenticate,
  authorize('ADMIN'),
  uploadUniversityThumbnail,
  UniversitiesController.uploadThumbnail,
);
router.post(
  '/:id/detect-accent',
  authenticate,
  authorize('ADMIN'),
  UniversitiesController.detectAccent,
);

module.exports = router;
