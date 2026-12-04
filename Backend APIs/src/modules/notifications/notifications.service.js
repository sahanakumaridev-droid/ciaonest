'use strict';

const prisma = require('../../config/database');
const { serializeNotification } = require('../../core/utils/notification.serializer');
const { buildPaginationMeta } = require('../../core/helpers/pagination.helper');
const logger = require('../../config/logger');
const { NotFoundError, ForbiddenError } = require('../../core/traits/error.traits');

const NotificationsService = {
  async list(userId, filters) {
    try {
      const paginated = filters.paginated !== 'false';
      const where = { userId };
      if (filters.unreadOnly === 'true') where.readAt = null;

      const orderBy = { createdAt: filters.sortOrder === 'asc' ? 'asc' : 'desc' };

      if (!paginated) {
        const rows = await prisma.notification.findMany({ where, orderBy });
        return { items: rows.map(serializeNotification), paginated: false };
      }

      const page = filters.page ?? 1;
      const limit = filters.limit ?? 50;
      const skip = (page - 1) * limit;

      const [total, rows] = await Promise.all([
        prisma.notification.count({ where }),
        prisma.notification.findMany({ where, orderBy, skip, take: limit }),
      ]);

      return {
        items: rows.map(serializeNotification),
        paginated: true,
        ...buildPaginationMeta(total, page, limit),
      };
    } catch (error) {
      logger.error('NotificationsService.list failed', { userId, error: error.message });
      throw error;
    }
  },

  async unreadCount(userId) {
    const count = await prisma.notification.count({
      where: { userId, readAt: null },
    });
    return { unreadCount: count };
  },

  async markRead(userId, id) {
    const row = await prisma.notification.findFirst({ where: { id } });
    if (!row) throw new NotFoundError('Notification', id);
    if (row.userId !== userId) throw new ForbiddenError();

    const updated = await prisma.notification.update({
      where: { id },
      data: { readAt: row.readAt ?? new Date() },
    });

    return serializeNotification(updated);
  },

  async markAllRead(userId) {
    await prisma.notification.updateMany({
      where: { userId, readAt: null },
      data: { readAt: new Date() },
    });
    return NotificationsService.unreadCount(userId);
  },
};

module.exports = NotificationsService;
