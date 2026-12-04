/** @param {string|null|undefined} iso */
function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' });
}

/**
 * @param {object|null} row
 */
export function mapReferralRow(row) {
  if (!row) return null;

  const referrerName = row.referrer?.fullName ?? row.referrer?.email ?? '—';
  const referredName =
    row.referredUser?.fullName ?? row.referredUser?.email ?? row.referredEmail ?? '—';

  return {
    id: row.id,
    code: row.code,
    referrer: referrerName,
    referrerEmail: row.referrer?.email ?? '',
    referrerId: row.referrerId,
    referred: referredName,
    referredEmail: row.referredUser?.email ?? row.referredEmail ?? '',
    signupCompleted: row.signupCompleted,
    bookingCompleted: row.bookingCompleted,
    signup: row.signupCompleted ? 'yes' : 'no',
    booking: row.bookingCompleted ? 'yes' : 'no',
    creditPoints: Number(row.creditPoints ?? 0),
    created: formatDate(row.createdAt),
    createdAt: row.createdAt,
    _raw: row,
  };
}

export default mapReferralRow;
