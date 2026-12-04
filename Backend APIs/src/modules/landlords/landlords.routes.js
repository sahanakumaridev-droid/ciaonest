'use strict';

const { Router } = require('express');
const LandlordsController = require('./landlords.controller');
const authenticate = require('../../core/middleware/auth.middleware');
const authorize = require('../../core/middleware/rbac.middleware');
const { uploadVerificationDocs } = require('../../uploads/verification.multer');
const { uploadAvatar } = require('../../uploads/avatar.multer');
const { BadRequestError } = require('../../core/traits/error.traits');

const router = Router();

function handleDocUpload(req, res, next) {
  uploadVerificationDocs(req, res, (err) => {
    if (err) return next(new BadRequestError(err.message || 'Upload failed'));
    next();
  });
}

function handleAvatarUpload(req, res, next) {
  uploadAvatar(req, res, (err) => {
    if (err) return next(new BadRequestError(err.message || 'Upload failed'));
    next();
  });
}

router.get('/me/overview', authenticate, authorize('LANDLORD'), LandlordsController.getDashboardOverview);
router.get('/me', authenticate, authorize('LANDLORD'), LandlordsController.getMe);
router.patch('/me', authenticate, authorize('LANDLORD'), LandlordsController.updateMe);
router.post(
  '/me/documents',
  authenticate,
  authorize('LANDLORD'),
  handleDocUpload,
  LandlordsController.uploadDocuments,
);
router.post(
  '/me/avatar',
  authenticate,
  authorize('LANDLORD'),
  handleAvatarUpload,
  LandlordsController.uploadAvatar,
);

router.get('/', authenticate, authorize('ADMIN'), LandlordsController.list);
router.get('/:id', authenticate, authorize('ADMIN'), LandlordsController.getById);
router.patch('/:id/status', authenticate, authorize('ADMIN'), LandlordsController.updateStatus);
router.delete('/:id', authenticate, authorize('ADMIN'), LandlordsController.hardDelete);

router.post(
  '/:id/verification/approve',
  authenticate,
  authorize('ADMIN'),
  LandlordsController.approveVerification,
);
router.post(
  '/:id/verification/reject',
  authenticate,
  authorize('ADMIN'),
  LandlordsController.rejectVerification,
);

module.exports = router;
