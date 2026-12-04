import { resolveMediaUrl } from '../mediaUrl.js';
import { inferMediaType } from '../messageMedia.js';
import { formatTime12h } from '../formatDateTime.js';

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
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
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
    name: other?.fullName ?? 'Landlord',
    landlordName: other?.fullName ?? 'Landlord',
    otherUserId: other?.id ?? null,
    property: property?.title ?? 'Property',
    propertyId: thread.propertyId,
    propertySlug: property?.slug ?? null,
    propertyImage: resolveMediaUrl(property?.coverImageUrl) || '/properties/property1.png',
    preview: messagePreviewText(last),
    time: formatRelative(last?.createdAt ?? thread.updatedAt),
    unread: (thread.unreadCount ?? 0) > 0,
    unreadCount: thread.unreadCount ?? 0,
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
    from: isMine ? 'student' : 'landlord',
    text: message.body ?? '',
    mediaUrl: resolveMediaUrl(message.mediaUrl),
    mediaType: message.mediaType ?? null,
    mediaFileName: message.mediaFileName ?? null,
    time: formatTime12h(message.createdAt),
    createdAt: message.createdAt,
    senderId: message.senderId,
    _raw: message,
  };
}

/**
 * @param {object|null} threadDetail
 * @param {number|null|undefined} currentUserId
 */
export function mapThreadDetail(threadDetail, currentUserId) {
  if (!threadDetail) return null;

  const landlord = threadDetail.participants?.find((p) => p.role === 'LANDLORD');
  const property = threadDetail.property;

  return {
    id: threadDetail.id,
    name: landlord?.fullName ?? 'Landlord',
    landlordName: landlord?.fullName ?? 'Landlord',
    property: property?.title ?? 'Property',
    propertyId: threadDetail.propertyId,
    propertySlug: property?.slug ?? null,
    propertyImage: resolveMediaUrl(property?.coverImageUrl) || '/properties/property1.png',
    unreadCount: threadDetail.unreadCount ?? 0,
    messages: (threadDetail.messages ?? [])
      .map((m) => mapChatMessage(m, currentUserId))
      .filter(Boolean),
    _raw: threadDetail,
  };
}

export default mapThreadInbox;
