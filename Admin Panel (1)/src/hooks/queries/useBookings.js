import { useQuery } from '@tanstack/react-query';
import bookingsService from '../../api/services/bookings.service.js';
import { mapBookingRow } from '../../lib/mappers/booking.mapper.js';
import { hasSession } from '../../api/auth.storage.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * @param {object} [apiFilters]
 */
export function useBookingsList(apiFilters = {}) {
  return useQuery({
    queryKey: queryKeys.bookings.list(apiFilters),
    queryFn: async () => {
      const { items } = await bookingsService.listBookings(apiFilters);
      return items.map(mapBookingRow).filter(Boolean);
    },
    enabled: hasSession(),
    staleTime: 30 * 1000,
  });
}

export default useBookingsList;
