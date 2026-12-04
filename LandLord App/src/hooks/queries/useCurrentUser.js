/**
 * TanStack Query hook — current user from GET /auth/me.
 * Enabled only when an access token exists in storage.
 */

import { useQuery } from '@tanstack/react-query';
import authService from '../../api/services/auth.service.js';
import { hasSession } from '../../api/auth.storage.js';
import { mapLandlordUser } from '../../lib/mappers/user.mapper.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * @param {{ enabled?: boolean }} [options]
 */
export function useCurrentUser(options = {}) {
  return useQuery({
    queryKey: queryKeys.auth.me,
    queryFn: async () => {
      const apiUser = await authService.getMe();
      return mapLandlordUser(apiUser);
    },
    enabled: options.enabled ?? hasSession(),
    staleTime: 60 * 1000,
  });
}

export default useCurrentUser;
