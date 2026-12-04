import { useQuery } from '@tanstack/react-query';
import homeTestimonialsService from '@/lib/api/services/home-testimonials.service';
import { mapHomeTestimonialCard } from '@/lib/mappers/testimonial.mapper';
import queryKeys from '@/lib/queryKeys';

export function useHomeTestimonials() {
  return useQuery({
    queryKey: queryKeys.homeTestimonials.list({ home: true, isActive: true, sortBy: 'createdAt', sortOrder: 'desc' }),
    queryFn: async () => {
      const { items } = await homeTestimonialsService.listHomeTestimonials({
        isActive: 'true',
        sortBy: 'createdAt',
        sortOrder: 'desc',
      });
      return items.map(mapHomeTestimonialCard).filter(Boolean);
    },
    staleTime: 5 * 60 * 1000,
  });
}
