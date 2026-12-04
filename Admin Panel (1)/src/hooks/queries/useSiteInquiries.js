import { useQuery } from '@tanstack/react-query';
import siteInquiriesService from '../../api/services/siteInquiries.service.js';
import { mapSiteInquiryDetail } from '../../lib/mappers/siteInquiry.mapper.js';
import { hasSession } from '../../api/auth.storage.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * @param {number|string|null|undefined} id
 * @param {{ enabled?: boolean }} [options]
 */
export function useSiteInquiryDetail(id, options = {}) {
  return useQuery({
    queryKey: queryKeys.siteInquiries.detail(id),
    queryFn: async () => {
      const row = await siteInquiriesService.getSiteInquiry(id);
      return mapSiteInquiryDetail(row);
    },
    enabled: (options.enabled ?? true) && Boolean(id) && hasSession(),
  });
}

export default useSiteInquiryDetail;
