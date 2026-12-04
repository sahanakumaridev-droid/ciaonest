import { useQuery } from '@tanstack/react-query';
import complaintsService from '@/lib/api/services/complaints.service';
import { hasSession } from '@/lib/api/auth.storage';
import queryKeys from '@/lib/queryKeys';

export function useComplaintsList({ enabled = true } = {}) {
  return useQuery({
    queryKey: queryKeys.complaints.list({ mine: true }),
    queryFn: async () => {
      const { items } = await complaintsService.listComplaints({ paginated: 'false' });
      return items;
    },
    enabled: enabled && hasSession(),
    staleTime: 30 * 1000,
  });
}

export default useComplaintsList;
