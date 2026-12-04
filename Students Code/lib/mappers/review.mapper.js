import { resolveMediaUrl } from '../mediaUrl.js';

const STATUS_LABELS = {
  PENDING: 'Pending',
  APPROVED: 'Published',
  REJECTED: 'Removed',
};

/**
 * @param {object|null} row
 */
export function mapStudentReview(row) {
  if (!row) return null;

  const property = row.property;

  return {
    id: row.id,
    propertyId: row.propertyId,
    status: row.status,
    statusLabel: STATUS_LABELS[row.status] ?? row.status,
    overallRating: row.overallRating,
    body: row.body,
    landlordReply: row.landlordReply,
    landlordReplyAt: row.landlordReplyAt,
    createdAt: row.createdAt,
    propertyTitle: property?.title ?? `Property #${row.propertyId}`,
    propertySlug: property?.slug ?? null,
    propertyImage:
      resolveMediaUrl(property?.coverImage ?? property?.media?.[0]?.url)
      || '/properties/property1.png',
  };
}

/**
 * Public property detail review (approved listings).
 * @param {object|null} row
 */
export function mapPropertyReview(row) {
  if (!row) return null;

  const student = row.student;
  const name =
    student?.fullName?.trim()
    || (student?.email ? student.email.split('@')[0] : null)
    || 'Student';

  return {
    id: row.id,
    overallRating: row.overallRating,
    body: row.body,
    landlordReply: row.landlordReply,
    landlordReplyAt: row.landlordReplyAt,
    createdAt: row.createdAt,
    authorName: name,
    authorInitial: name.charAt(0).toUpperCase(),
  };
}

export default mapStudentReview;
