import { useQuery } from '@tanstack/react-query';
import reviewsService from '@/lib/api/services/reviews.service';
import { mapStudentReview } from '@/lib/mappers/review.mapper';
import { hasSession } from '@/lib/api/auth.storage';
import queryKeys from '@/lib/queryKeys';
import { usePaginatedList } from '@/hooks/usePaginatedList';

/**
 * @param {{ enabled?: boolean }} [options]
 */
export function useMyReviews(options = {}) {
  return usePaginatedList({
    queryKey: queryKeys.reviews.list({ mine: true }),
    enabled: options.enabled ?? hasSession(),
    initialLimit: 10,
    fetchPage: async ({ page, limit }) => {
      const { items, meta } = await reviewsService.listReviews({
        paginated: 'true',
        page,
        limit,
        sortOrder: 'desc',
      });
      return {
        items: items.map(mapStudentReview).filter(Boolean),
        meta: meta ?? {},
      };
    },
  });
}

export default useMyReviews;
