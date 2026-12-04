import { useMutation } from '@tanstack/react-query';
import couponsService from '@/lib/api/services/coupons.service';

export function useValidateCoupon() {
  return useMutation({
    mutationFn: (code) => couponsService.validateCoupon({ code: code.trim() }),
  });
}

export function useRedeemCoupon() {
  return useMutation({
    mutationFn: ({ couponId, propertyId }) =>
      couponsService.redeemCoupon(couponId, propertyId ? { propertyId } : {}),
  });
}
