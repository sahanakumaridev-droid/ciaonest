/**
 * Map API user (auth/me) to landlord UI user shape used by header & dashboard.
 */

import { resolveMediaUrl } from '../mediaUrl.js';

/**
 * @param {object|null} apiUser - Response from GET /auth/me or login payload.user
 */
export function mapLandlordUser(apiUser) {
  if (!apiUser) return null;

  const profile = apiUser.landlordProfile ?? {};

  return {
    id: apiUser.id,
    email: apiUser.email,
    role: apiUser.role,
    status: apiUser.status,
    name: profile.fullName ?? apiUser.email ?? profile.phone ?? 'Landlord',
    phone: profile.phone ?? null,
    businessName: profile.businessName ?? null,
    city: profile.city ?? null,
    verified: profile.verificationStatus === 'APPROVED',
    verificationStatus: profile.verificationStatus ?? 'PENDING',
    profileComplete: profile.profileComplete ?? false,
    rejectionReason: profile.rejectionReason ?? null,
    avatar: profile.avatarUrl
      ? `${resolveMediaUrl(profile.avatarUrl)}?v=${new Date(profile.updatedAt ?? Date.now()).getTime()}`
      : null,
    landlordProfile: profile,
  };
}
