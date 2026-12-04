import { useQuery } from '@tanstack/react-query';
import areasService from '@/lib/api/services/areas.service';
import universitiesService from '@/lib/api/services/universities.service';
import {
  mapHomeUniversityCard,
  mapHomeAreaCard,
} from '@/lib/mappers/reference.mapper';
import queryKeys from '@/lib/queryKeys';

export function useHomeUniversities() {
  return useQuery({
    queryKey: queryKeys.universities.list({ home: true, isActive: true, isFeatured: true }),
    queryFn: async () => {
      const { items } = await universitiesService.listUniversities({
        paginated: 'false',
        isActive: 'true',
        isFeatured: 'true',
        sortBy: 'sortOrder',
        sortOrder: 'asc',
      });
      return items
        .map(mapHomeUniversityCard)
        .filter(Boolean)
        .sort((a, b) => (b.properties ?? 0) - (a.properties ?? 0));
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useHomeAreas() {
  return useQuery({
    queryKey: queryKeys.reference.homeAreas,
    queryFn: async () => {
      const { items: areas } = await areasService.listAreas({
        paginated: 'false',
        isActive: 'true',
        isFeatured: 'true',
        sortBy: 'sortOrder',
        sortOrder: 'asc',
        limit: 10,
      });

      const cards = areas
        .map((row) => mapHomeAreaCard(row, row.city))
        .filter(Boolean)
        .slice(0, 10);

      const primary = areas[0]?.city;

      return {
        city: primary
          ? {
              id: primary.id,
              name: primary.name,
              slug: primary.slug,
              thumbnailUrl: primary.thumbnailUrl ?? null,
            }
          : null,
        areas: cards,
      };
    },
    staleTime: 5 * 60 * 1000,
  });
}
