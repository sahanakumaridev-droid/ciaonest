'use strict';

const { Router } = require('express');
const JobsController = require('./jobs.controller');
const authenticate = require('../../core/middleware/auth.middleware');
const { optionalAuthenticate } = require('../../core/middleware/auth.middleware');
const authorize = require('../../core/middleware/rbac.middleware');
const { uploadJobResume } = require('../../uploads/resume.multer');
const { BadRequestError } = require('../../core/traits/error.traits');

const router = Router();

function handleResumeUpload(req, res, next) {
  uploadJobResume(req, res, (err) => {
    if (err) {
      return next(new BadRequestError(err.message || 'CV upload failed'));
    }
    next();
  });
}

router.get('/applications/me', authenticate, authorize('STUDENT'), JobsController.listApplications);
router.get('/applications', authenticate, authorize('ADMIN'), JobsController.listApplications);
router.patch(
  '/applications/:id',
  authenticate,
  authorize('ADMIN'),
  JobsController.updateApplication,
);

router.get('/', optionalAuthenticate, JobsController.list);
router.post('/', authenticate, authorize('ADMIN'), JobsController.create);

router.get('/:id/applications', authenticate, authorize('ADMIN'), JobsController.listApplications);
router.post('/:id/apply', optionalAuthenticate, handleResumeUpload, JobsController.apply);
router.get('/:id', optionalAuthenticate, JobsController.getById);
router.patch('/:id', authenticate, authorize('ADMIN'), JobsController.update);

module.exports = router;
