/**
 * TanStack Query hook — landlord profile from GET /landlords/me.
 */

import { useQuery } from '@tanstack/react-query';
import landlordsService from '../../api/services/landlords.service.js';
import { mapLandlordProfile } from '../../lib/mappers/landlord.mapper.js';
import { hasSession } from '../../api/auth.storage.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * @param {{ enabled?: boolean }} [options]
 */
export function useLandlordProfile(options = {}) {
  return useQuery({
    queryKey: queryKeys.landlords.me,
    queryFn: async () => {
      const profile = await landlordsService.getMyProfile();
      return mapLandlordProfile(profile);
    },
    enabled: options.enabled ?? hasSession(),
    staleTime: 30 * 1000,
  });
}

export default useLandlordProfile;
