import { resolveMediaUrl } from '../mediaUrl.js';

/**
 * Map API user (auth/me or login) to dashboard UI user shape.
 *
 * @param {object|null} apiUser
 */
export function mapStudentUser(apiUser) {
  if (!apiUser) return null;

  const profile = apiUser.studentProfile ?? {};
  const university = profile.university;
  const fullName =
    (typeof profile.fullName === 'string' && profile.fullName.trim()) ||
    (typeof apiUser.displayName === 'string' && apiUser.displayName.trim()) ||
    apiUser.email;

  return {
    id: apiUser.id,
    email: apiUser.email,
    role: apiUser.role,
    status: apiUser.status,
    fullName,
    phone: profile.phone ?? '',
    university:
      university?.shortName ??
      university?.name ??
      profile.universityName ??
      '',
    universityId: profile.universityId ?? null,
    program: profile.program ?? '',
    year: profile.yearOfStudy ?? profile.year ?? '',
    city: profile.city ?? '',
    preferredAreas: profile.preferredAreas ?? [],
    budget: profile.budgetMin != null && profile.budgetMax != null
      ? [profile.budgetMin, profile.budgetMax]
      : [3000, 60000],
    genderPreference: profile.genderPreference ?? 'all',
    avatarUrl: profile.avatarUrl ? resolveMediaUrl(profile.avatarUrl) : null,
    createdAt: apiUser.createdAt ?? new Date().toISOString(),
    referralCode: profile.referralCode ?? '',
    studentProfile: profile,
  };
}

export default mapStudentUser;
