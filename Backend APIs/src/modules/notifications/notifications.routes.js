'use strict';

const { Router } = require('express');
const NotificationsController = require('./notifications.controller');
const authenticate = require('../../core/middleware/auth.middleware');

const router = Router();

router.use(authenticate);

router.get('/unread-count', NotificationsController.unreadCount);
router.post('/read-all', NotificationsController.markAllRead);
router.get('/', NotificationsController.list);
router.patch('/:id/read', NotificationsController.markRead);

module.exports = router;
