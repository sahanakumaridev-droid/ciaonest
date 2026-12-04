'use strict';

const { serializePropertySummary } = require('./property-summary.serializer');

/**
 * @param {object|null} message
 */
function serializeMessage(message) {
  if (!message) return null;

  return {
    id: message.id,
    threadId: message.threadId,
    senderId: message.senderId,
    body: message.body,
    mediaUrl: message.mediaUrl,
    mediaType: message.mediaType,
    mediaFileName: message.mediaFileName,
    readAt: message.readAt,
    createdAt: message.createdAt,
    sender: message.sender
      ? {
          id: message.sender.id,
          fullName:
            message.sender.studentProfile?.fullName
            ?? message.sender.landlordProfile?.fullName
            ?? null,
          role: message.sender.role,
        }
      : undefined,
  };
}

/**
 * @param {object|null} user
 */
function participantDisplayName(user) {
  if (!user) return null;
  const profileName = user.studentProfile?.fullName ?? user.landlordProfile?.fullName;
  if (profileName?.trim()) return profileName.trim();
  const email = user.email?.trim();
  if (email) return email.split('@')[0];
  return null;
}

/**
 * Inbox row for current user.
 * @param {object} participant - MessageThreadParticipant with thread
 * @param {object|null} lastMessage
 */
function serializeThreadInbox(participant, lastMessage) {
  const thread = participant.thread;
  const property = thread?.property;

  const other = thread?.participants?.find((p) => p.userId !== participant.userId);

  return {
    id: thread.id,
    propertyId: thread.propertyId,
    unreadCount: participant.unreadCount,
    lastReadAt: participant.lastReadAt,
    updatedAt: thread.updatedAt,
    createdAt: thread.createdAt,
    property: property ? serializePropertySummary(property) : null,
    otherParticipant: other?.user
      ? {
          id: other.user.id,
          role: other.user.role,
          fullName: participantDisplayName(other.user),
          avatarUrl:
            other.user.studentProfile?.avatarUrl
            ?? other.user.landlordProfile?.avatarUrl
            ?? null,
        }
      : null,
    lastMessage: lastMessage ? serializeMessage(lastMessage) : null,
  };
}

/**
 * Thread detail with messages.
 * @param {object} thread
 * @param {object[]} messages
 * @param {object} participant - current user's participant row
 */
/**
 * @param {object|null} user - participant user with profiles
 */
function serializeParticipantUser(user, options = {}) {
  if (!user) return null;

  const base = {
    id: user.id,
    role: user.role,
    fullName: participantDisplayName(user),
    avatarUrl:
      user.studentProfile?.avatarUrl
      ?? user.landlordProfile?.avatarUrl
      ?? null,
    businessName: user.landlordProfile?.businessName ?? null,
  };

  if (!options.includeContact) return base;

  return {
    ...base,
    email: user.email ?? null,
    phone: user.studentProfile?.phone ?? user.landlordProfile?.phone ?? null,
  };
}

/**
 * Admin inbox row — student ↔ landlord on a listing.
 * @param {object} thread - MessageThread with property + participants
 * @param {object|null} lastMessage
 */
function serializeAdminThreadListItem(thread, lastMessage) {
  const studentParticipant = thread.participants?.find((p) => p.user?.role === 'STUDENT');
  const landlordParticipant = thread.participants?.find((p) => p.user?.role === 'LANDLORD');

  return {
    id: thread.id,
    propertyId: thread.propertyId,
    createdAt: thread.createdAt,
    updatedAt: thread.updatedAt,
    property: thread.property ? serializePropertySummary(thread.property) : null,
    student: serializeParticipantUser(studentParticipant?.user, { includeContact: true }),
    landlord: serializeParticipantUser(landlordParticipant?.user, { includeContact: true }),
    lastMessage: lastMessage ? serializeMessage(lastMessage) : null,
  };
}

/**
 * Admin thread detail (read-only oversight).
 * @param {object} thread
 * @param {object[]} messages
 */
function serializeAdminThreadDetail(thread, messages) {
  const studentParticipant = thread.participants?.find((p) => p.user?.role === 'STUDENT');
  const landlordParticipant = thread.participants?.find((p) => p.user?.role === 'LANDLORD');

  return {
    id: thread.id,
    propertyId: thread.propertyId,
    createdAt: thread.createdAt,
    updatedAt: thread.updatedAt,
    property: thread.property ? serializePropertySummary(thread.property) : null,
    student: serializeParticipantUser(studentParticipant?.user, { includeContact: true }),
    landlord: serializeParticipantUser(landlordParticipant?.user, { includeContact: true }),
    messages: messages.map(serializeMessage),
  };
}

function serializeThreadDetail(thread, messages, participant) {
  const property = thread.property;

  return {
    id: thread.id,
    propertyId: thread.propertyId,
    unreadCount: participant.unreadCount,
    lastReadAt: participant.lastReadAt,
    createdAt: thread.createdAt,
    updatedAt: thread.updatedAt,
    property: property ? serializePropertySummary(property) : null,
    participants: (thread.participants ?? []).map((p) => ({
      userId: p.userId,
      role: p.user.role,
      fullName: participantDisplayName(p.user),
      avatarUrl:
        p.user.studentProfile?.avatarUrl
        ?? p.user.landlordProfile?.avatarUrl
        ?? null,
    })),
    messages: messages.map(serializeMessage),
  };
}

module.exports = {
  serializeMessage,
  serializeThreadInbox,
  serializeThreadDetail,
  serializeAdminThreadListItem,
  serializeAdminThreadDetail,
};
