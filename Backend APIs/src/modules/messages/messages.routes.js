'use strict';

const { Router } = require('express');
const MessagesController = require('./messages.controller');
const authenticate = require('../../core/middleware/auth.middleware');
const authorize = require('../../core/middleware/rbac.middleware');
const { uploadMessageAttachment } = require('../../uploads/message.multer');
const { BadRequestError } = require('../../core/traits/error.traits');

const router = Router();

function handleMessageUpload(req, res, next) {
  uploadMessageAttachment(req, res, (err) => {
    if (err) {
      return next(new BadRequestError(err.message || 'Upload failed'));
    }
    next();
  });
}

router.get(
  '/threads',
  authenticate,
  authorize('STUDENT', 'LANDLORD', 'ADMIN'),
  MessagesController.listThreads,
);

router.post('/threads', authenticate, authorize('STUDENT'), MessagesController.createThread);

router.post(
  '/threads/open',
  authenticate,
  authorize('LANDLORD'),
  MessagesController.openThread,
);

router.get(
  '/threads/:id',
  authenticate,
  authorize('STUDENT', 'LANDLORD', 'ADMIN'),
  MessagesController.getThread,
);

router.post(
  '/threads/:id/messages',
  authenticate,
  authorize('STUDENT', 'LANDLORD'),
  handleMessageUpload,
  MessagesController.sendMessage,
);

router.post(
  '/threads/:id/read',
  authenticate,
  authorize('STUDENT', 'LANDLORD'),
  MessagesController.markRead,
);

module.exports = router;
