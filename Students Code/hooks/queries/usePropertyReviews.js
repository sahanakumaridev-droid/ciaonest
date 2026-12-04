import { useQuery } from '@tanstack/react-query';
import reviewsService from '@/lib/api/services/reviews.service';
import { mapPropertyReview } from '@/lib/mappers/review.mapper';
import queryKeys from '@/lib/queryKeys';

/**
 * Approved reviews for a property detail page.
 * @param {number|string|undefined|null} propertyId
 * @param {{ enabled?: boolean }} [options]
 */
export function usePropertyReviews(propertyId, options = {}) {
  const id = propertyId != null ? Number(propertyId) : null;

  return useQuery({
    queryKey: queryKeys.reviews.list({ propertyId: id }),
    enabled: (options.enabled ?? true) && Number.isFinite(id) && id > 0,
    queryFn: async () => {
      const all = [];
      let page = 1;
      let totalPages = 1;

      do {
        const { items, meta } = await reviewsService.listReviews({
          propertyId: id,
          paginated: 'true',
          page,
          limit: 50,
          sortOrder: 'desc',
        });
        all.push(...items);
        totalPages = meta?.totalPages ?? 1;
        page += 1;
      } while (page <= totalPages);

      return all.map(mapPropertyReview).filter(Boolean);
    },
  });
}

export default usePropertyReviews;
