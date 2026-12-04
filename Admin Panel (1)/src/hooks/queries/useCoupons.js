import { useQuery } from '@tanstack/react-query';
import couponsService from '../../api/services/coupons.service.js';
import { mapCouponRow } from '../../lib/mappers/coupon.mapper.js';
import { hasSession } from '../../api/auth.storage.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * @param {object} [apiFilters]
 */
export function useCouponsList(apiFilters = {}) {
  return useQuery({
    queryKey: queryKeys.coupons.list(apiFilters),
    queryFn: async () => {
      const { items } = await couponsService.listCoupons(apiFilters);
      return items.map(mapCouponRow).filter(Boolean);
    },
    enabled: hasSession(),
    staleTime: 30 * 1000,
  });
}

/**
 * @param {number|string|null|undefined} id
 * @param {{ enabled?: boolean }} [options]
 */
export function useCouponDetail(id, options = {}) {
  return useQuery({
    queryKey: queryKeys.coupons.detail(id),
    queryFn: async () => {
      const coupon = await couponsService.getCoupon(id);
      return mapCouponRow(coupon);
    },
    enabled: (options.enabled ?? true) && Boolean(id) && hasSession(),
  });
}

export default useCouponsList;
