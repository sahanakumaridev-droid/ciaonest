'use strict';

const { Router } = require('express');
const AreasController = require('./areas.controller');
const authenticate = require('../../core/middleware/auth.middleware');
const authorize = require('../../core/middleware/rbac.middleware');
const { uploadAreaThumbnail } = require('../../uploads/reference.multer');

const router = Router();

router.get('/', AreasController.list);
router.get('/:id', AreasController.getById);

router.post('/', authenticate, authorize('ADMIN', 'LANDLORD'), AreasController.create);
router.patch('/:id', authenticate, authorize('ADMIN'), AreasController.update);
router.delete('/:id', authenticate, authorize('ADMIN'), AreasController.remove);
router.post(
  '/:id/thumbnail',
  authenticate,
  authorize('ADMIN'),
  uploadAreaThumbnail,
  AreasController.uploadThumbnail,
);

module.exports = router;
