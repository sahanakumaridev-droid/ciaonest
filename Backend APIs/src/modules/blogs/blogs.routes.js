'use strict';

const { Router } = require('express');
const BlogsController = require('./blogs.controller');
const authenticate = require('../../core/middleware/auth.middleware');
const { optionalAuthenticate } = require('../../core/middleware/auth.middleware');
const authorize = require('../../core/middleware/rbac.middleware');
const { uploadBlogFiles } = require('../../uploads/blog.multer');
const { BadRequestError } = require('../../core/traits/error.traits');

const router = Router();

function handleUpload(req, res, next) {
  uploadBlogFiles(req, res, (err) => {
    if (err) {
      return next(new BadRequestError(err.message || 'Upload failed'));
    }
    next();
  });
}

router.get('/', optionalAuthenticate, BlogsController.list);
router.get('/slug/:slug', optionalAuthenticate, BlogsController.getBySlug);
router.get('/:id', optionalAuthenticate, BlogsController.getById);

router.post(
  '/',
  authenticate,
  authorize('ADMIN'),
  handleUpload,
  BlogsController.create,
);

router.patch(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  handleUpload,
  BlogsController.update,
);

module.exports = router;
