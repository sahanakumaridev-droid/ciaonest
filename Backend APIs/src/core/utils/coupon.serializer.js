'use strict';

function serializeCoupon(coupon) {
  if (!coupon) return null;

  return {
    id: coupon.id,
    code: coupon.code,
    type: coupon.type,
    discountValue: Number(coupon.discountValue),
    status: coupon.status,
    usageLimit: coupon.usageLimit,
    usedCount: coupon.usedCount,
    startsAt: coupon.startsAt,
    expiresAt: coupon.expiresAt,
    createdAt: coupon.createdAt,
    updatedAt: coupon.updatedAt,
    universities: (coupon.universities ?? []).map((u) => u.university ?? u),
  };
}

module.exports = { serializeCoupon };
