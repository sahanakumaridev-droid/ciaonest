import { useQuery } from '@tanstack/react-query';
import reviewsService from '../../api/services/reviews.service.js';
import { mapReviewRow, mapReviewDetail } from '../../lib/mappers/review.mapper.js';
import { hasSession } from '../../api/auth.storage.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * @param {object} [apiFilters]
 */
export function useReviewsList(apiFilters = {}) {
  return useQuery({
    queryKey: queryKeys.reviews.list(apiFilters),
    queryFn: async () => {
      const { items } = await reviewsService.listReviews(apiFilters);
      return items.map(mapReviewRow).filter(Boolean);
    },
    enabled: hasSession(),
    staleTime: 30 * 1000,
  });
}

/**
 * @param {number|string|null|undefined} id
 * @param {{ enabled?: boolean }} [options]
 */
export function useReviewDetail(id, options = {}) {
  return useQuery({
    queryKey: queryKeys.reviews.detail(id),
    queryFn: async () => {
      const review = await reviewsService.getReview(id);
      return mapReviewDetail(review);
    },
    enabled: (options.enabled ?? true) && Boolean(id) && hasSession(),
  });
}

export default useReviewsList;
