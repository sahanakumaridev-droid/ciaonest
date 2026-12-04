'use strict';

const { Router } = require('express');
const OpportunitiesController = require('./opportunities.controller');
const authenticate = require('../../core/middleware/auth.middleware');
const authorize = require('../../core/middleware/rbac.middleware');
const { uploadOpportunityFiles } = require('../../uploads/opportunity.multer');
const { BadRequestError } = require('../../core/traits/error.traits');

const router = Router();

function handleUpload(req, res, next) {
  uploadOpportunityFiles(req, res, (err) => {
    if (err) {
      return next(new BadRequestError(err.message || 'Upload failed'));
    }
    next();
  });
}

router.get('/saved', authenticate, authorize('STUDENT'), OpportunitiesController.listSaved);

router.get('/submissions/me', authenticate, authorize('STUDENT'), OpportunitiesController.listSubmissions);
router.post('/submissions', authenticate, authorize('STUDENT'), OpportunitiesController.createSubmission);

router.get('/submissions', authenticate, authorize('ADMIN'), OpportunitiesController.listSubmissions);
router.patch(
  '/submissions/:id',
  authenticate,
  authorize('ADMIN'),
  OpportunitiesController.reviewSubmission,
);

router.get('/', authenticate, authorize('STUDENT', 'ADMIN'), OpportunitiesController.list);
router.post(
  '/',
  authenticate,
  authorize('ADMIN'),
  handleUpload,
  OpportunitiesController.create,
);

router.post('/:id/click', authenticate, authorize('STUDENT'), OpportunitiesController.recordClick);
router.post('/:id/download', authenticate, authorize('STUDENT'), OpportunitiesController.recordDownload);
router.post('/:id/save', authenticate, authorize('STUDENT'), OpportunitiesController.save);
router.delete('/:id/save', authenticate, authorize('STUDENT'), OpportunitiesController.unsave);

router.get('/:id', authenticate, authorize('STUDENT', 'ADMIN'), OpportunitiesController.getById);
router.patch(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  handleUpload,
  OpportunitiesController.update,
);

module.exports = router;
