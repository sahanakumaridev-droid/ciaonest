import { useQuery } from '@tanstack/react-query';
import seoPagesService from '../../api/services/seoPages.service.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * @param {object} [filters]
 */
export function useSeoPagesList(filters = {}) {
  return useQuery({
    queryKey: queryKeys.seoPages.list(filters),
    queryFn: async () => {
      const { items } = await seoPagesService.listSeoPages({
        paginated: 'false',
        ...filters,
      });
      return items;
    },
    staleTime: 30 * 1000,
  });
}

/**
 * @param {number|string|undefined} id
 */
export function useSeoPageDetail(id) {
  return useQuery({
    queryKey: queryKeys.seoPages.detail(id),
    queryFn: () => seoPagesService.getSeoPage(id),
    enabled: Boolean(id),
  });
}

export default useSeoPagesList;
