import { useUniversityFilterOptions } from '@/hooks/queries/useUniversityFilterOptions';
import { useAreaFilterOptions } from '@/hooks/queries/useAreaFilterOptions';

/**
 * Universities + area labels for the home hero search.
 */
export function useHeroSearchOptions() {
  const universitiesQuery = useUniversityFilterOptions();
  const areasQuery = useAreaFilterOptions();

  return {
    universities: universitiesQuery.data ?? [],
    areas: areasQuery.data ?? [],
    isLoading: universitiesQuery.isLoading || areasQuery.isLoading,
    isError: universitiesQuery.isError || areasQuery.isError,
  };
}
