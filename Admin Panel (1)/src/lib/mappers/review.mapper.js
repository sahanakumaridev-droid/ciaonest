import { resolveMediaUrl } from '../mediaUrl.js';

/** @param {string|null|undefined} iso */
function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' });
}

const STATUS_TO_UI = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
};

/**
 * @param {object|null} review
 */
export function mapReviewRow(review) {
  if (!review) return null;

  const property = review.property ?? {};
  const landlord =
    property.landlord?.fullName
    ?? property.landlord?.businessName
    ?? '—';

  const media = (review.media ?? []).map((m) => ({
    id: m.id,
    url: resolveMediaUrl(m.url),
    type: m.type,
  }));

  return {
    id: review.id,
    student: review.student?.fullName ?? review.student?.email ?? 'Student',
    studentEmail: review.student?.email ?? '',
    property: property.title ?? '—',
    propertyId: review.propertyId,
    landlord,
    city: property.city ?? '—',
    rating: review.overallRating ?? 0,
    text: review.body ?? '',
    status: STATUS_TO_UI[review.status] ?? review.status?.toLowerCase?.(),
    statusRaw: review.status,
    flagged: Boolean(review.flagged),
    flagReason: review.flagReason,
    hasMedia: media.length > 0,
    media,
    landlordReply: review.landlordReply ?? '',
    submitted: formatDate(review.createdAt),
    cleanliness: review.cleanliness,
    security: review.security,
    wifi: review.internetQuality,
    facilities: review.facilities,
    location: review.location,
    value: review.valueForMoney,
    _raw: review,
  };
}

/**
 * @param {object|null} review
 */
export function mapReviewDetail(review) {
  return mapReviewRow(review);
}

export default mapReviewRow;
