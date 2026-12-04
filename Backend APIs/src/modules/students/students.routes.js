'use strict';

const { Router } = require('express');
const StudentsController = require('./students.controller');
const authenticate = require('../../core/middleware/auth.middleware');
const authorize = require('../../core/middleware/rbac.middleware');

const router = Router();

router.get('/me', authenticate, authorize('STUDENT'), StudentsController.getMe);
router.patch('/me', authenticate, authorize('STUDENT'), StudentsController.updateMe);

router.get('/', authenticate, authorize('ADMIN'), StudentsController.list);
router.get('/:id', authenticate, authorize('ADMIN'), StudentsController.getById);
router.patch('/:id/status', authenticate, authorize('ADMIN'), StudentsController.updateStatus);

module.exports = router;
