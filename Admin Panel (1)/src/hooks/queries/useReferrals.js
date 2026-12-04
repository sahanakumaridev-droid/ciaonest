import { useQuery } from '@tanstack/react-query';
import referralsService from '../../api/services/referrals.service.js';
import { mapReferralRow } from '../../lib/mappers/referral.mapper.js';
import { hasSession } from '../../api/auth.storage.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * @param {object} [apiFilters]
 */
export function useReferralsList(apiFilters = {}) {
  return useQuery({
    queryKey: queryKeys.referrals.list(apiFilters),
    queryFn: async () => {
      const { items } = await referralsService.listReferrals(apiFilters);
      return items.map(mapReferralRow).filter(Boolean);
    },
    enabled: hasSession(),
    staleTime: 30 * 1000,
  });
}

export default useReferralsList;
