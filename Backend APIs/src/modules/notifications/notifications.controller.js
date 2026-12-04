'use strict';

const NotificationsService = require('./notifications.service');
const ResponseTraits = require('../../core/traits/response.traits');
const { validate, idParamSchema, listNotificationSchema } = require('./notifications.validator');

function sendList(res, result) {
  if (!result.paginated) return ResponseTraits.success(res, result.items);
  return ResponseTraits.paginated(res, result.items, {
    total: result.total,
    page: result.page,
    limit: result.limit,
    totalPages: result.totalPages,
  });
}

const NotificationsController = {
  async list(req, res, next) {
    try {
      const filters = validate(listNotificationSchema, req.query);
      const result = await NotificationsService.list(req.userId, filters);
      return sendList(res, result);
    } catch (err) {
      next(err);
    }
  },

  async unreadCount(req, res, next) {
    try {
      const data = await NotificationsService.unreadCount(req.userId);
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  async markRead(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const data = await NotificationsService.markRead(req.userId, id);
      return ResponseTraits.success(res, data, 'Notification read');
    } catch (err) {
      next(err);
    }
  },

  async markAllRead(req, res, next) {
    try {
      const data = await NotificationsService.markAllRead(req.userId);
      return ResponseTraits.success(res, data, 'All notifications read');
    } catch (err) {
      next(err);
    }
  },
};

module.exports = NotificationsController;
