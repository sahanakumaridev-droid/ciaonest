/**
 * Map API review payloads ↔ landlord reviews UI shape.
 */

/**
 * @param {string|null|undefined} iso
 */
function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' });
}

/**
 * @param {object|null} review
 */
export function mapReviewRow(review) {
  if (!review) return null;

  const canReply = review.status === 'APPROVED' && !review.landlordReply;

  return {
    id: review.id,
    propertyId: review.propertyId,
    student: review.student?.fullName ?? 'Student',
    property: review.property?.title ?? `Property #${review.propertyId}`,
    rating: review.overallRating ?? 0,
    text: review.body ?? '',
    replied: Boolean(review.landlordReply),
    landlordReply: review.landlordReply ?? '',
    landlordReplyAt: review.landlordReplyAt ?? null,
    status: review.status,
    statusRaw: review.status,
    flagged: review.flagged ?? false,
    date: formatDate(review.createdAt),
    createdAt: review.createdAt,
    canReply,
    _raw: review,
  };
}

/**
 * Client-side filter for "needs reply" tab.
 * @param {ReturnType<typeof mapReviewRow>} row
 */
export function isUnansweredReview(row) {
  return row?.statusRaw === 'APPROVED' && !row.replied;
}
