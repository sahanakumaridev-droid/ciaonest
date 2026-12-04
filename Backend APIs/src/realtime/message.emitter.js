'use strict';

const prisma = require('../config/database');
const { getIO, isUserOnline } = require('./socket.server');
const { serializeMessage, serializeThreadInbox } = require('../core/utils/message.serializer');
const logger = require('../config/logger');

let pushService = null;

function getPushService() {
  if (!pushService) {
    // Lazy load to avoid circular deps
    pushService = require('../modules/push/push.service');
  }
  return pushService;
}

/**
 * Notify thread participants of a new message (Socket.IO + Web Push fallback).
 * @param {{ threadId: number, senderId: number, message: object }} params
 */
async function emitNewMessage({ threadId, senderId, message }) {
  try {
    const io = getIO();
    const serialized = message.id ? message : serializeMessage(message);

    const participants = await prisma.messageThreadParticipant.findMany({
      where: { threadId },
      include: {
        user: {
          select: {
            id: true,
            role: true,
            studentProfile: { select: { fullName: true } },
            landlordProfile: { select: { fullName: true } },
          },
        },
        thread: {
          include: {
            property: {
              include: {
                media: { orderBy: { sortOrder: 'asc' }, take: 1 },
              },
            },
            participants: {
              include: {
                user: {
                  select: {
                    id: true,
                    role: true,
                    studentProfile: { select: { fullName: true } },
                    landlordProfile: { select: { fullName: true } },
                  },
                },
              },
            },
          },
        },
      },
    });

    const payload = {
      threadId,
      message: serialized,
    };

    for (const participant of participants) {
      if (participant.userId === senderId) continue;

      const recipientId = participant.userId;
      const inboxRow = serializeThreadInbox(participant, serialized);

      if (io) {
        io.to(`user:${recipientId}`).emit('message:new', {
          ...payload,
          thread: inboxRow,
        });
        io.to(`thread:${threadId}`).emit('message:new', payload);
      }

      const online = await isUserOnline(recipientId);
      if (!online) {
        const senderName =
          serialized.sender?.fullName
          ?? participants.find((p) => p.userId === senderId)?.user?.studentProfile?.fullName
          ?? participants.find((p) => p.userId === senderId)?.user?.landlordProfile?.fullName
          ?? 'New message';

        const propertyTitle = participant.thread?.property?.title ?? 'CiaoNest';

        const recipientRole = participant.user?.role ?? 'LANDLORD';
        const messagesPath =
          recipientRole === 'STUDENT'
            ? `/dashboard/messages?thread=${threadId}`
            : `/messages?thread=${threadId}`;

        await getPushService().sendToUser(recipientId, {
          title: `${senderName} — ${propertyTitle}`,
          body: serialized.body?.slice(0, 200) ?? 'You have a new message',
          url: messagesPath,
          tag: `thread-${threadId}`,
          role: recipientRole,
        });
      }
    }
  } catch (error) {
    logger.error('emitNewMessage failed', { threadId, error: error.message });
  }
}

/**
 * Notify other participants that messages were read.
 * @param {{ threadId: number, readerId: number }} params
 */
async function emitThreadRead({ threadId, readerId }) {
  try {
    const io = getIO();
    if (!io) return;

    const participants = await prisma.messageThreadParticipant.findMany({
      where: { threadId },
      select: { userId: true },
    });

    for (const { userId } of participants) {
      if (userId === readerId) continue;
      io.to(`user:${userId}`).emit('thread:read', { threadId, readerId });
    }
  } catch (error) {
    logger.error('emitThreadRead failed', { threadId, error: error.message });
  }
}

module.exports = {
  emitNewMessage,
  emitThreadRead,
};
