import { useQuery } from '@tanstack/react-query';
import homeTestimonialsService from '../../api/services/home-testimonials.service.js';
import { mapHomeTestimonial } from '../../lib/mappers/reference.mapper.js';
import { hasSession } from '../../api/auth.storage.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * @param {object} [apiFilters]
 */
export function useHomeTestimonialsList(apiFilters = {}) {
  const filters = {
    sortBy: 'createdAt',
    sortOrder: 'desc',
    ...apiFilters,
  };

  return useQuery({
    queryKey: queryKeys.homeTestimonials.list(filters),
    queryFn: async () => {
      const { items } = await homeTestimonialsService.listHomeTestimonials(filters);
      return items.map(mapHomeTestimonial);
    },
    enabled: hasSession(),
    staleTime: 60 * 1000,
  });
}

export default useHomeTestimonialsList;
