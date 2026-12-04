/**
 * TanStack Query hooks for property reviews.
 */

import { useQuery } from '@tanstack/react-query';
import reviewsService from '../../api/services/reviews.service.js';
import { mapReviewRow } from '../../lib/mappers/review.mapper.js';
import { hasSession } from '../../api/auth.storage.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * @param {object} [filters]
 * @param {{ enabled?: boolean }} [options]
 */
export function useReviewsList(filters = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.reviews.list(filters),
    queryFn: async () => {
      const { items } = await reviewsService.list({ paginated: 'false', ...filters });
      return items.map(mapReviewRow);
    },
    enabled: options.enabled ?? hasSession(),
    staleTime: 30 * 1000,
  });
}

export default useReviewsList;
