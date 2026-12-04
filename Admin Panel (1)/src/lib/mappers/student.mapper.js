const STATUS_TO_UI = {
  ACTIVE: 'active',
  PENDING: 'pending',
  SUSPENDED: 'suspended',
};

const UI_TO_STATUS = {
  active: 'ACTIVE',
  pending: 'PENDING',
  suspended: 'SUSPENDED',
};

/** @param {string|null|undefined} iso */
function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' });
}

/**
 * @param {object|null} profile — API student profile
 */
export function mapStudentRow(profile) {
  if (!profile) return null;

  const user = profile.user ?? {};

  return {
    id: user.id ?? profile.userId,
    userId: profile.userId,
    profileId: profile.id,
    name: profile.fullName ?? user.email ?? 'Student',
    email: user.email ?? '',
    phone: profile.phone ?? '—',
    university: profile.university?.shortName ?? profile.university?.name ?? '—',
    city: profile.city ?? '—',
    status: STATUS_TO_UI[user.status] ?? 'active',
    statusRaw: user.status ?? 'ACTIVE',
    saved: profile.stats?.savedCount ?? 0,
    inquiries: profile.stats?.leadCount ?? 0,
    joined: formatDate(user.createdAt ?? profile.createdAt),
    program: profile.program,
    yearOfStudy: profile.yearOfStudy,
    budgetMin: profile.budgetMin,
    budgetMax: profile.budgetMax,
    referralCode: profile.referralCode,
    _raw: profile,
  };
}

/**
 * @param {object|null} profile
 */
export function mapStudentDetail(profile) {
  const row = mapStudentRow(profile);
  if (!row) return null;

  return {
    ...row,
    preferredAreas: profile.preferredAreas ?? [],
    genderPreference: profile.genderPreference,
    referralPoints: profile.referralPoints,
    emailVerified: profile.user?.emailVerified,
    updatedAt: formatDate(profile.updatedAt),
  };
}

export function apiStatusFromUi(uiStatus) {
  return UI_TO_STATUS[uiStatus] ?? uiStatus?.toUpperCase?.();
}

export default mapStudentRow;
