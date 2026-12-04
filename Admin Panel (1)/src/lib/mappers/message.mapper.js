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

/** @param {string|null|undefined} iso */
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

function formatTime(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' });
}

/**
 * @param {object|null} thread
 */
export function mapAdminThreadInbox(thread) {
  if (!thread) return null;

  const property = thread.property;
  const student = thread.student;
  const landlord = thread.landlord;
  const last = thread.lastMessage;

  return {
    id: thread.id,
    propertyId: thread.propertyId,
    propertyTitle: property?.title ?? 'Listing',
    propertyArea: property ? `${property.area}, ${property.city}` : '',
    propertyImage: resolveMediaUrl(property?.coverImageUrl) || null,
    propertyStatus: property?.status ?? null,
    studentName: student?.fullName ?? 'Student',
    studentEmail: student?.email ?? '',
    landlordName: landlord?.fullName ?? landlord?.businessName ?? 'Landlord',
    landlordEmail: landlord?.email ?? '',
    preview: messagePreviewText(last),
    time: formatRelative(last?.createdAt ?? thread.updatedAt),
    updatedAt: thread.updatedAt,
    _raw: thread,
  };
}

/**
 * @param {object|null} message
 */
export function mapAdminChatMessage(message) {
  if (!message) return null;

  const role = message.sender?.role ?? 'STUDENT';
  const from = role === 'LANDLORD' ? 'landlord' : role === 'STUDENT' ? 'student' : 'other';

  return {
    id: message.id,
    from,
    senderRole: role,
    text: message.body ?? '',
    mediaUrl: resolveMediaUrl(message.mediaUrl),
    mediaType: message.mediaType ?? null,
    mediaFileName: message.mediaFileName ?? null,
    time: formatTime(message.createdAt),
    createdAt: message.createdAt,
    senderName: message.sender?.fullName ?? null,
    _raw: message,
  };
}

/**
 * @param {object|null} detail
 */
export function mapAdminThreadDetail(detail) {
  if (!detail) return null;

  const property = detail.property;

  return {
    id: detail.id,
    propertyId: detail.propertyId,
    property: property
      ? {
          id: property.id,
          title: property.title,
          slug: property.slug,
          status: property.status,
          propertyType: property.propertyType,
          city: property.city,
          area: property.area,
          address: property.address,
          monthlyRent: property.monthlyRent,
          coverImageUrl: resolveMediaUrl(property.coverImageUrl),
          landlordName: property.landlord?.fullName ?? property.landlord?.businessName ?? null,
        }
      : null,
    student: detail.student,
    landlord: detail.landlord,
    messages: (detail.messages ?? []).map(mapAdminChatMessage),
    updatedAt: detail.updatedAt,
    _raw: detail,
  };
}
