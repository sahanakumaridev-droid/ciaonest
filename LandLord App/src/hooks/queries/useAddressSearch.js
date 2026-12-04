import { useQuery } from '@tanstack/react-query';
import { searchAddresses } from '../../lib/geocodeAddress';
import queryKeys from '../../lib/queryKeys';
import { useDebouncedValue } from '../useDebouncedValue';

const DEBOUNCE_MS = 500;

/**
 * Debounced address suggestions for listing location fields.
 * Searches only the typed query (no city/area appended).
 *
 * @param {{ query: string, enabled?: boolean, limit?: number }} params
 */
export function useAddressSearch({
  query = '',
  enabled = true,
  limit = 6,
}) {
  const trimmed = query?.trim() ?? '';
  const debouncedQuery = useDebouncedValue(trimmed, DEBOUNCE_MS);
  const shouldSearch = enabled && debouncedQuery.length >= 3;
  const querySettled = trimmed === debouncedQuery;

  const queryResult = useQuery({
    queryKey: queryKeys.geocode.addresses({ q: debouncedQuery, limit }),
    queryFn: ({ signal }) =>
      searchAddresses({ query: debouncedQuery, limit, signal }),
    enabled: shouldSearch,
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
    // Do not keep previous query's suggestions while typing a new phrase
  });

  return {
    ...queryResult,
    // Hide stale suggestions until debounce catches up with current input
    data: querySettled ? (queryResult.data ?? []) : [],
    debouncedQuery,
    inputQuery: trimmed,
    isDebouncing: trimmed.length >= 3 && !querySettled,
  };
}

export default useAddressSearch;
