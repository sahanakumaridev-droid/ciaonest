'use strict';

const { Router } = require('express');
const PropertiesController = require('./properties.controller');
const authenticate = require('../../core/middleware/auth.middleware');
const { optionalAuthenticate } = require('../../core/middleware/auth.middleware');
const authorize = require('../../core/middleware/rbac.middleware');
const requireVerifiedLandlord = require('../../core/middleware/landlord-verified.middleware');
const { uploadPropertyImages, uploadPropertyVideo } = require('../../uploads/property.multer');
const { BadRequestError } = require('../../core/traits/error.traits');

const router = Router();

/** Multer error → AppError */
function handlePropertyUpload(req, res, next) {
  uploadPropertyImages(req, res, (err) => {
    if (err) {
      return next(new BadRequestError(err.message || 'Upload failed'));
    }
    next();
  });
}

function handlePropertyVideoUpload(req, res, next) {
  uploadPropertyVideo(req, res, (err) => {
    if (err) {
      return next(new BadRequestError(err.message || 'Video upload failed'));
    }
    next();
  });
}

// Student saved list (before /:id)
router.get('/saved', authenticate, authorize('STUDENT'), PropertiesController.listSaved);

// Admin report queue (before /:id)
router.get(
  '/report-queue',
  authenticate,
  authorize('ADMIN'),
  PropertiesController.listReportQueue,
);

// Public browse (optional auth for isSaved flag)
router.get('/slug/:slug', optionalAuthenticate, PropertiesController.getBySlug);
router.get('/', optionalAuthenticate, PropertiesController.list);

// Landlord
router.post('/', authenticate, authorize('LANDLORD'), requireVerifiedLandlord, PropertiesController.create);

// By id
router.get('/:id', optionalAuthenticate, PropertiesController.getById);
router.patch('/:id', authenticate, authorize('LANDLORD', 'ADMIN'), requireVerifiedLandlord, PropertiesController.update);
router.delete('/:id', authenticate, authorize('LANDLORD', 'ADMIN'), PropertiesController.remove);

router.post('/:id/submit', authenticate, authorize('LANDLORD'), requireVerifiedLandlord, PropertiesController.submit);
router.post(
  '/:id/media',
  authenticate,
  authorize('LANDLORD'),
  requireVerifiedLandlord,
  handlePropertyUpload,
  PropertiesController.uploadMedia,
);
router.delete(
  '/:id/media/:mediaId',
  authenticate,
  authorize('LANDLORD'),
  requireVerifiedLandlord,
  PropertiesController.deleteMedia,
);
router.post(
  '/:id/video',
  authenticate,
  authorize('LANDLORD'),
  requireVerifiedLandlord,
  handlePropertyVideoUpload,
  PropertiesController.uploadVideo,
);
router.patch(
  '/:id/media/order',
  authenticate,
  authorize('LANDLORD'),
  requireVerifiedLandlord,
  PropertiesController.reorderMedia,
);

// Student engagement
router.post('/:id/save', authenticate, authorize('STUDENT'), PropertiesController.save);
router.delete('/:id/save', authenticate, authorize('STUDENT'), PropertiesController.unsave);
router.post('/:id/report', authenticate, authorize('STUDENT'), PropertiesController.report);

router.get(
  '/:id/analytics',
  authenticate,
  authorize('LANDLORD', 'ADMIN'),
  PropertiesController.analytics,
);

// Admin moderation
router.post('/:id/approve', authenticate, authorize('ADMIN'), PropertiesController.approve);
router.post('/:id/reject', authenticate, authorize('ADMIN'), PropertiesController.reject);
router.post('/:id/dismiss-report', authenticate, authorize('ADMIN'), PropertiesController.dismissReport);
router.post(
  '/:id/reports/:studentId/verify',
  authenticate,
  authorize('ADMIN'),
  PropertiesController.verifyPendingReport,
);
router.post(
  '/:id/reports/:studentId/dismiss',
  authenticate,
  authorize('ADMIN'),
  PropertiesController.dismissPendingReport,
);
router.patch('/:id/feature', authenticate, authorize('ADMIN'), PropertiesController.feature);

// Archive
router.post(
  '/:id/archive',
  authenticate,
  authorize('LANDLORD', 'ADMIN'),
  requireVerifiedLandlord,
  PropertiesController.archive,
);

module.exports = router;
