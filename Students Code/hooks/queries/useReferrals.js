import { useQuery } from '@tanstack/react-query';
import referralsService from '@/lib/api/services/referrals.service';
import { mapReferralStats } from '@/lib/mappers/referral.mapper';
import { hasSession } from '@/lib/api/auth.storage';
import queryKeys from '@/lib/queryKeys';

/**
 * @param {{ enabled?: boolean }} [options]
 */
export function useReferralStats({ enabled = true } = {}) {
  return useQuery({
    queryKey: queryKeys.referrals.me,
    queryFn: async () => {
      const raw = await referralsService.getMyReferralStats();
      return mapReferralStats(raw);
    },
    enabled: enabled && hasSession(),
    staleTime: 30 * 1000,
  });
}

export default useReferralStats;
