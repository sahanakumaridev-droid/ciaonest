import { useMutation, useQueryClient } from '@tanstack/react-query';
import siteInquiriesService from '../../api/services/siteInquiries.service.js';
import { mapSiteInquiryDetail } from '../../lib/mappers/siteInquiry.mapper.js';
import queryKeys from '../../lib/queryKeys.js';

export function useUpdateSiteInquiryStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status }) => {
      const row = await siteInquiriesService.updateSiteInquiryStatus(id, status);
      return mapSiteInquiryDetail(row);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.siteInquiries.all });
      if (data?.id) {
        queryClient.setQueryData(queryKeys.siteInquiries.detail(data.id), data);
      }
    },
  });
}

export default useUpdateSiteInquiryStatus;
