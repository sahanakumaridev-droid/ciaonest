'use strict';

const prisma = require('../../config/database');
const messageRepo = require('../../repositories/message.repository');
const { THREAD_PROPERTY_INCLUDE } = require('../../repositories/message.repository');
const { emitNewMessage, emitThreadRead } = require('../../realtime/message.emitter');
const {
  serializeThreadInbox,
  serializeThreadDetail,
  serializeAdminThreadListItem,
  serializeAdminThreadDetail,
  serializeMessage,
} = require('../../core/utils/message.serializer');
const { buildPaginationMeta } = require('../../core/helpers/pagination.helper');
const { requireActiveProperty, assertThreadParticipant } = require('../../core/helpers/property-access.helper');
const logger = require('../../config/logger');
const { NotFoundError, ForbiddenError, BadRequestError } = require('../../core/traits/error.traits');

const MessagesService = {
  /**
   * @param {number} userId
   * @param {object} filters
   */
  async listThreads(userId, filters) {
    try {
      const paginated = filters.paginated !== 'false';

      if (!paginated) {
        const rows = await messageRepo.listInboxForUser(userId, {
          sortOrder: filters.sortOrder,
          propertyId: filters.propertyId,
        });
        const items = await Promise.all(
          rows.map(async (p) => {
            const last = await messageRepo.getLastMessage(p.threadId);
            return serializeThreadInbox(p, last);
          }),
        );
        return { items, paginated: false };
      }

      const page = filters.page ?? 1;
      const limit = filters.limit ?? 50;
      const skip = (page - 1) * limit;

      const inboxFilter = { propertyId: filters.propertyId };
      const [total, rows] = await Promise.all([
        messageRepo.countInboxForUser(userId, inboxFilter),
        messageRepo.listInboxForUser(userId, {
          sortOrder: filters.sortOrder,
          propertyId: filters.propertyId,
          skip,
          take: limit,
        }),
      ]);

      const items = await Promise.all(
        rows.map(async (p) => {
          const last = await messageRepo.getLastMessage(p.threadId);
          return serializeThreadInbox(p, last);
        }),
      );

      return {
        items,
        paginated: true,
        ...buildPaginationMeta(total, page, limit),
      };
    } catch (error) {
      logger.error('MessagesService.listThreads failed', { userId, error: error.message });
      throw error;
    }
  },

  /**
   * @param {number} studentId
   * @param {object} data
   */
  async createThread(studentId, data) {
    try {
      const property = await requireActiveProperty(data.propertyId);
      const landlordId = property.landlordId;

      if (studentId === landlordId) {
        throw new BadRequestError('Cannot message your own listing');
      }

      let thread = await messageRepo.findThreadForPair(data.propertyId, studentId, landlordId);
      let isNew = false;

      if (!thread) {
        isNew = true;
        thread = await prisma.$transaction(async (tx) => {
          const created = await tx.messageThread.create({
            data: {
              propertyId: data.propertyId,
              participants: {
                create: [
                  { userId: studentId, unreadCount: 0 },
                  { userId: landlordId, unreadCount: 0 },
                ],
              },
            },
          });

          await tx.propertyLead.create({
            data: {
              propertyId: data.propertyId,
              studentId,
              channel: 'MESSAGE',
              status: 'NEW',
            },
          });

          await tx.property.update({
            where: { id: data.propertyId },
            data: { leadCount: { increment: 1 } },
          });

          return created;
        });
      }

      if (data.body?.trim()) {
        await MessagesService._sendMessage(thread.id, studentId, { body: data.body.trim() });
      }

      const participant = await messageRepo.getParticipant(thread.id, studentId);
      const detailed = await messageRepo.findThreadDetailed(thread.id);
      const messages = await messageRepo.listMessages(thread.id);
      const result = {
        ...serializeThreadDetail(detailed, messages, participant),
        isNew,
      };

      const lastMsg = messages[messages.length - 1];
      if (lastMsg) {
        await emitNewMessage({
          threadId: thread.id,
          senderId: studentId,
          message: lastMsg,
        });
      }

      return result;
    } catch (error) {
      logger.error('MessagesService.createThread failed', { studentId, error: error.message });
      throw error;
    }
  },

  /**
   * Landlord opens (or creates) a thread with a student for a listing.
   * @param {number} landlordId
   * @param {{ propertyId: number, studentId: number }} data
   */
  async openThread(landlordId, data) {
    try {
      const property = await requireActiveProperty(data.propertyId);
      if (property.landlordId !== landlordId) {
        throw new ForbiddenError('You do not own this listing');
      }

      const student = await prisma.user.findFirst({
        where: { id: data.studentId, role: 'STUDENT', status: { not: 'DELETED' } },
        select: { id: true },
      });
      if (!student) throw new NotFoundError('Student', data.studentId);

      if (data.studentId === landlordId) {
        throw new BadRequestError('Cannot message yourself');
      }

      let thread = await messageRepo.findThreadForPair(
        data.propertyId,
        data.studentId,
        landlordId,
      );

      if (!thread) {
        thread = await prisma.messageThread.create({
          data: {
            propertyId: data.propertyId,
            participants: {
              create: [
                { userId: data.studentId, unreadCount: 0 },
                { userId: landlordId, unreadCount: 0 },
              ],
            },
          },
        });
      }

      const participant = await messageRepo.getParticipant(thread.id, landlordId);
      const detailed = await messageRepo.findThreadDetailed(thread.id);
      const messages = await messageRepo.listMessages(thread.id);

      return serializeThreadDetail(detailed, messages, participant);
    } catch (error) {
      logger.error('MessagesService.openThread failed', { landlordId, error: error.message });
      throw error;
    }
  },

  /** Admin: all threads (read-only oversight). */
  async listThreadsAdmin(filters) {
    try {
      const paginated = filters.paginated !== 'false';

      if (!paginated) {
        const rows = await messageRepo.listThreadsAdmin({
          sortOrder: filters.sortOrder,
          propertyId: filters.propertyId,
          search: filters.search,
        });
        const items = await Promise.all(
          rows.map(async (thread) => {
            const last = await messageRepo.getLastMessage(thread.id);
            return serializeAdminThreadListItem(thread, last);
          }),
        );
        return { items, paginated: false };
      }

      const page = filters.page ?? 1;
      const limit = filters.limit ?? 50;
      const skip = (page - 1) * limit;

      const [total, rows] = await Promise.all([
        messageRepo.countThreadsAdmin({
          propertyId: filters.propertyId,
          search: filters.search,
        }),
        messageRepo.listThreadsAdmin({
          sortOrder: filters.sortOrder,
          propertyId: filters.propertyId,
          search: filters.search,
          skip,
          take: limit,
        }),
      ]);

      const items = await Promise.all(
        rows.map(async (thread) => {
          const last = await messageRepo.getLastMessage(thread.id);
          return serializeAdminThreadListItem(thread, last);
        }),
      );

      return {
        items,
        paginated: true,
        ...buildPaginationMeta(total, page, limit),
      };
    } catch (error) {
      logger.error('MessagesService.listThreadsAdmin failed', { error: error.message });
      throw error;
    }
  },

  /** Admin: thread detail without participant membership. */
  async getThreadAdmin(threadId) {
    try {
      const thread = await messageRepo.findThreadDetailed(threadId);
      if (!thread) throw new NotFoundError('Thread', threadId);

      const messages = await messageRepo.listMessages(threadId);
      return serializeAdminThreadDetail(thread, messages);
    } catch (error) {
      logger.error('MessagesService.getThreadAdmin failed', { threadId, error: error.message });
      throw error;
    }
  },

  /** @param {number} userId @param {number} threadId */
  async getThread(userId, threadId) {
    try {
      const participant = await messageRepo.getParticipant(threadId, userId);
      assertThreadParticipant(participant);

      const thread = await messageRepo.findThreadDetailed(threadId);
      if (!thread) throw new NotFoundError('Thread', threadId);

      const messages = await messageRepo.listMessages(threadId);
      return serializeThreadDetail(thread, messages, participant);
    } catch (error) {
      logger.error('MessagesService.getThread failed', { threadId, error: error.message });
      throw error;
    }
  },

  /** @param {number} userId @param {number} threadId @param {{ body?: string|null, mediaUrl?: string|null, mediaType?: string|null, fileName?: string|null }} payload */
  async sendMessage(userId, threadId, payload) {
    try {
      const participant = await messageRepo.getParticipant(threadId, userId);
      assertThreadParticipant(participant);

      const message = await MessagesService._sendMessage(threadId, userId, payload);
      const serialized = serializeMessage(message);
      await emitNewMessage({ threadId, senderId: userId, message: serialized });
      return serialized;
    } catch (error) {
      logger.error('MessagesService.sendMessage failed', { threadId, error: error.message });
      throw error;
    }
  },

  /** @param {number} userId @param {number} threadId */
  async markRead(userId, threadId) {
    try {
      const participant = await messageRepo.getParticipant(threadId, userId);
      assertThreadParticipant(participant);

      await prisma.$transaction(async (tx) => {
        await tx.messageThreadParticipant.update({
          where: { threadId_userId: { threadId, userId } },
          data: { unreadCount: 0, lastReadAt: new Date() },
        });

        await tx.message.updateMany({
          where: {
            threadId,
            senderId: { not: userId },
            readAt: null,
          },
          data: { readAt: new Date() },
        });

        const thread = await tx.messageThread.findUnique({
          where: { id: threadId },
          select: {
            propertyId: true,
            participants: {
              select: { userId: true, user: { select: { role: true } } },
            },
          },
        });

        const readerIsLandlord = thread?.participants?.some(
          (p) => p.userId === userId && p.user?.role === 'LANDLORD',
        );
        if (readerIsLandlord && thread) {
          const studentIds = thread.participants
            .filter((p) => p.user?.role === 'STUDENT')
            .map((p) => p.userId);
          if (studentIds.length) {
            await tx.propertyLead.updateMany({
              where: {
                propertyId: thread.propertyId,
                studentId: { in: studentIds },
                channel: 'MESSAGE',
                status: 'NEW',
              },
              data: { status: 'CONTACTED' },
            });
          }
        }
      });

      await emitThreadRead({ threadId, readerId: userId });
      return MessagesService.getThread(userId, threadId);
    } catch (error) {
      logger.error('MessagesService.markRead failed', { threadId, error: error.message });
      throw error;
    }
  },

  async _sendMessage(threadId, senderId, payload) {
    const body = typeof payload === 'string' ? payload : payload?.body ?? null;
    const mediaUrl = typeof payload === 'object' ? payload?.mediaUrl ?? null : null;
    const mediaType = typeof payload === 'object' ? payload?.mediaType ?? null : null;
    const mediaFileName = typeof payload === 'object' ? payload?.fileName ?? null : null;

    if (!body?.trim() && !mediaUrl) {
      throw new BadRequestError('Message body or attachment is required');
    }

    return prisma.$transaction(async (tx) => {
      const message = await tx.message.create({
        data: {
          threadId,
          senderId,
          body: body?.trim() || null,
          mediaUrl,
          mediaType,
          mediaFileName,
        },
        include: {
          sender: {
            select: {
              id: true,
              role: true,
              studentProfile: { select: { fullName: true } },
              landlordProfile: { select: { fullName: true } },
            },
          },
        },
      });

      await tx.messageThread.update({
        where: { id: threadId },
        data: { updatedAt: new Date() },
      });

      const participants = await tx.messageThreadParticipant.findMany({
        where: { threadId },
      });

      for (const p of participants) {
        if (p.userId === senderId) continue;
        await tx.messageThreadParticipant.update({
          where: { threadId_userId: { threadId, userId: p.userId } },
          data: { unreadCount: { increment: 1 } },
        });
      }

      return message;
    });
  },
};

module.exports = MessagesService;
