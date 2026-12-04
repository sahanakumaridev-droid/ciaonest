'use strict';

const prisma = require('../config/database');
const BaseRepository = require('./base.repository');
const logger = require('../config/logger');

const PARTICIPANT_USER_SELECT = {
  id: true,
  email: true,
  role: true,
  studentProfile: { select: { fullName: true, phone: true, avatarUrl: true } },
  landlordProfile: { select: { fullName: true, phone: true, businessName: true, avatarUrl: true } },
};

const THREAD_PROPERTY_INCLUDE = {
  property: {
    include: {
      landlord: {
        select: {
          id: true,
          landlordProfile: { select: { fullName: true, phone: true, businessName: true } },
        },
      },
      media: { orderBy: { sortOrder: 'asc' }, take: 1 },
    },
  },
  participants: {
    include: { user: { select: PARTICIPANT_USER_SELECT } },
  },
};

class MessageRepository extends BaseRepository {
  constructor(db) {
    super(db, 'messageThread');
  }

  /** @param {number} threadId */
  async findThreadDetailed(threadId) {
    try {
      return this.model.findFirst({
        where: { id: threadId },
        include: THREAD_PROPERTY_INCLUDE,
      });
    } catch (error) {
      logger.error('MessageRepository.findThreadDetailed failed', { threadId, error: error.message });
      throw error;
    }
  }

  /**
   * Find thread for property + student + landlord pair.
   * @param {number} propertyId
   * @param {number} studentId
   * @param {number} landlordId
   */
  async findThreadForPair(propertyId, studentId, landlordId) {
    try {
      const threads = await this.model.findMany({
        where: {
          propertyId,
          AND: [
            { participants: { some: { userId: studentId } } },
            { participants: { some: { userId: landlordId } } },
          ],
        },
        include: { participants: true },
      });

      return threads.find((t) => t.participants.length === 2) ?? null;
    } catch (error) {
      logger.error('MessageRepository.findThreadForPair failed', { propertyId, error: error.message });
      throw error;
    }
  }

  /**
   * @param {number} userId
   * @param {object} [options]
   */
  async listInboxForUser(userId, options = {}) {
    try {
      const where = { userId };
      if (options.propertyId) {
        where.thread = { propertyId: options.propertyId };
      }

      return prisma.messageThreadParticipant.findMany({
        where,
        include: {
          thread: { include: THREAD_PROPERTY_INCLUDE },
        },
        orderBy: { thread: { updatedAt: options.sortOrder === 'asc' ? 'asc' : 'desc' } },
        skip: options.skip,
        take: options.take,
      });
    } catch (error) {
      logger.error('MessageRepository.listInboxForUser failed', { userId, error: error.message });
      throw error;
    }
  }

  /** @param {number} userId @param {{ propertyId?: number }} [options] */
  async countInboxForUser(userId, options = {}) {
    const where = { userId };
    if (options.propertyId) {
      where.thread = { propertyId: options.propertyId };
    }
    return prisma.messageThreadParticipant.count({ where });
  }

  /**
   * Build admin list filter (platform-wide threads).
   * @param {object} filters
   */
  _buildAdminThreadWhere(filters = {}) {
    const where = {};

    if (filters.propertyId) {
      where.propertyId = filters.propertyId;
    }

    if (filters.search?.trim()) {
      const q = filters.search.trim();
      where.OR = [
        { property: { title: { contains: q } } },
        { property: { city: { contains: q } } },
        { property: { area: { contains: q } } },
        {
          participants: {
            some: {
              user: {
                OR: [
                  { email: { contains: q } },
                  { studentProfile: { is: { fullName: { contains: q } } } },
                  { landlordProfile: { is: { fullName: { contains: q } } } },
                ],
              },
            },
          },
        },
      ];
    }

    return where;
  }

  /**
   * Admin: all message threads with property + participants.
   * @param {object} [options]
   */
  async listThreadsAdmin(options = {}) {
    try {
      const where = this._buildAdminThreadWhere(options);
      return this.model.findMany({
        where,
        include: THREAD_PROPERTY_INCLUDE,
        orderBy: { updatedAt: options.sortOrder === 'asc' ? 'asc' : 'desc' },
        skip: options.skip,
        take: options.take,
      });
    } catch (error) {
      logger.error('MessageRepository.listThreadsAdmin failed', { error: error.message });
      throw error;
    }
  }

  /** @param {object} [filters] */
  async countThreadsAdmin(filters = {}) {
    return this.model.count({ where: this._buildAdminThreadWhere(filters) });
  }

  /** @param {number} threadId */
  async getLastMessage(threadId) {
    return prisma.message.findFirst({
      where: { threadId },
      orderBy: { createdAt: 'desc' },
      include: {
        sender: { select: PARTICIPANT_USER_SELECT },
      },
    });
  }

  /** @param {number} threadId */
  async listMessages(threadId, options = {}) {
    return prisma.message.findMany({
      where: { threadId },
      orderBy: { createdAt: 'asc' },
      skip: options.skip,
      take: options.take,
      include: {
        sender: { select: PARTICIPANT_USER_SELECT },
      },
    });
  }

  /** @param {number} threadId */
  async countMessages(threadId) {
    return prisma.message.count({ where: { threadId } });
  }

  /** @param {number} threadId @param {number} userId */
  async getParticipant(threadId, userId) {
    return prisma.messageThreadParticipant.findUnique({
      where: { threadId_userId: { threadId, userId } },
    });
  }

  withTx(tx) {
    return new MessageRepository(tx);
  }
}

module.exports = new MessageRepository();
module.exports.THREAD_PROPERTY_INCLUDE = THREAD_PROPERTY_INCLUDE;
module.exports.PARTICIPANT_USER_SELECT = PARTICIPANT_USER_SELECT;
