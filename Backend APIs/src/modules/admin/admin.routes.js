'use strict';

const { Router } = require('express');
const AdminController = require('./admin.controller');
const authenticate = require('../../core/middleware/auth.middleware');
const authorize = require('../../core/middleware/rbac.middleware');

const router = Router();

router.get('/overview', authenticate, authorize('ADMIN'), AdminController.overview);

module.exports = router;
