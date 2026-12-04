/** @param {string|null|undefined} iso */
function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' });
}

export const COUPON_TYPE_LABELS = {
  FLAT: 'flat',
  PERCENTAGE: 'percentage',
  UNIVERSITY: 'university',
};

export const UI_TO_COUPON_TYPE = {
  flat: 'FLAT',
  percentage: 'PERCENTAGE',
  university: 'UNIVERSITY',
};

const STATUS_TO_UI = {
  ACTIVE: 'active',
  EXPIRED: 'expired',
  DISABLED: 'disabled',
};

/**
 * @param {object|null} coupon
 */
export function mapCouponRow(coupon) {
  if (!coupon) return null;

  const typeUi = COUPON_TYPE_LABELS[coupon.type] ?? coupon.type?.toLowerCase?.();
  const unis = coupon.universities ?? [];
  const scope =
    unis.length === 0
      ? 'All universities'
      : unis.length === 1
        ? unis[0].shortName ?? unis[0].name
        : `${unis.length} universities`;

  let discount = '';
  if (coupon.type === 'PERCENTAGE') {
    discount = `${coupon.discountValue}%`;
  } else {
    discount = `PKR ${Number(coupon.discountValue).toLocaleString()}`;
  }

  const now = Date.now();
  const expiredByDate = coupon.expiresAt && new Date(coupon.expiresAt).getTime() < now;
  let status = STATUS_TO_UI[coupon.status] ?? coupon.status?.toLowerCase?.();
  if (coupon.status === 'ACTIVE' && expiredByDate) {
    status = 'expired';
  }

  return {
    id: coupon.id,
    code: coupon.code,
    type: typeUi,
    typeRaw: coupon.type,
    discount,
    discountValue: coupon.discountValue,
    university: scope,
    universityIds: unis.map((u) => u.id),
    usageLimit: coupon.usageLimit ?? 'Unlimited',
    usageLimitRaw: coupon.usageLimit,
    used: coupon.usedCount ?? 0,
    start: formatDate(coupon.startsAt),
    expiry: formatDate(coupon.expiresAt),
    startsAt: coupon.startsAt,
    expiresAt: coupon.expiresAt,
    status,
    statusRaw: coupon.status,
    _raw: coupon,
  };
}

export default mapCouponRow;
