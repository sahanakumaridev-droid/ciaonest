/**
 * TanStack Query hooks for bookings.
 */

import { useQuery } from '@tanstack/react-query';
import bookingsService from '../../api/services/bookings.service.js';
import { mapBookingRow } from '../../lib/mappers/booking.mapper.js';
import { hasSession } from '../../api/auth.storage.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * @param {object} [filters]
 * @param {{ enabled?: boolean }} [options]
 */
export function useBookingsList(filters = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.bookings.list(filters),
    queryFn: async () => {
      const { items } = await bookingsService.list({ paginated: 'false', ...filters });
      return items.map(mapBookingRow);
    },
    enabled: options.enabled ?? hasSession(),
    staleTime: 20 * 1000,
  });
}

export default useBookingsList;
