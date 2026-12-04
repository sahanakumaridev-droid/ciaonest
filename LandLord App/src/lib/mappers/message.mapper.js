/**
 * Map API message/thread payloads ↔ landlord chat UI shape.
 */

import { resolveMediaUrl } from '../mediaUrl.js';
import { inferMediaType } from '../messageMedia.js';

/** @param {object|null|undefined} last */
export function messagePreviewText(last) {
  if (!last) return 'No messages yet';
  if (last.body?.trim()) return last.body.trim();
  const type = inferMediaType(last.mediaType, last.mediaUrl);
  if (type === 'IMAGE') return '📷 Photo';
  if (type === 'DOCUMENT' || last.mediaUrl) return '📎 Attachment';
  return 'No messages yet';
}

/**
 * @param {string|null|undefined} iso
 */
function formatRelative(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay === 1) return 'Yesterday';
  if (diffDay < 7) return `${diffDay}d ago`;
  return date.toLocaleDateString('en-PK', { month: 'short', day: 'numeric' });
}

/**
 * @param {string|null|undefined} iso
 */
function formatTime(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' });
}

/**
 * @param {object|null} thread
 * @param {number|null|undefined} currentUserId
 */
export function mapThreadInbox(thread, currentUserId) {
  if (!thread) return null;

  const other = thread.otherParticipant;
  const last = thread.lastMessage;
  const property = thread.property;

  return {
    id: thread.id,
    name: other?.fullName ?? 'Student',
    avatarUrl: resolveMediaUrl(other?.avatarUrl),
    otherUserId: other?.id ?? null,
    property: property?.title ?? 'Property',
    propertyId: thread.propertyId,
    propertySlug: property?.slug ?? null,
    propertyImage: resolveMediaUrl(property?.coverImageUrl),
    preview: messagePreviewText(last),
    time: formatRelative(last?.createdAt ?? thread.updatedAt),
    unread: (thread.unreadCount ?? 0) > 0,
    unreadCount: thread.unreadCount ?? 0,
    lastMessageId: last?.id ?? null,
    lastMessageAt: last?.createdAt ?? thread.updatedAt,
    updatedAt: thread.updatedAt,
    _raw: thread,
  };
}

/**
 * @param {object|null} message
 * @param {number|null|undefined} currentUserId
 */
export function mapChatMessage(message, currentUserId) {
  if (!message) return null;

  const isMine = message.senderId === currentUserId;

  return {
    id: message.id,
    from: isMine ? 'landlord' : 'student',
    text: message.body ?? '',
    mediaUrl: resolveMediaUrl(message.mediaUrl),
    mediaType: message.mediaType ?? null,
    mediaFileName: message.mediaFileName ?? null,
    time: formatTime(message.createdAt),
    createdAt: message.createdAt,
    readAt: message.readAt,
    senderId: message.senderId,
    senderName: message.sender?.fullName ?? null,
    _raw: message,
  };
}

/**
 * @param {object|null} threadDetail
 * @param {number|null|undefined} currentUserId
 */
export function mapThreadDetail(threadDetail, currentUserId) {
  if (!threadDetail) return null;

  const student = threadDetail.participants?.find((p) => p.role === 'STUDENT');
  const property = threadDetail.property;

  return {
    id: threadDetail.id,
    name: student?.fullName ?? 'Student',
    avatarUrl: resolveMediaUrl(student?.avatarUrl),
    property: property?.title ?? 'Property',
    propertyId: threadDetail.propertyId,
    propertySlug: property?.slug ?? null,
    propertyImage: resolveMediaUrl(property?.coverImageUrl),
    unreadCount: threadDetail.unreadCount ?? 0,
    messages: (threadDetail.messages ?? []).map((m) => mapChatMessage(m, currentUserId)),
    _raw: threadDetail,
  };
}
