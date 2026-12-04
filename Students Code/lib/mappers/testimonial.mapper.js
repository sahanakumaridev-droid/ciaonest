import { resolveMediaUrl } from '../mediaUrl.js';

/**
 * @param {object} row — API home testimonial row
 */
export function mapHomeTestimonialCard(row) {
  if (!row?.id) return null;

  return {
    id: row.id,
    name: row.name,
    university: row.universityLabel,
    avatar: row.avatarInitials || '?',
    avatarUrl: resolveMediaUrl(row.avatarUrl),
    rating: row.rating ?? 5,
    text: row.body,
  };
}
