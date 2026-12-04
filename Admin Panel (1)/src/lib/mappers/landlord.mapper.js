import { resolveMediaUrl } from '../mediaUrl.js';

const VERIFICATION_TO_UI = {
  APPROVED: 'verified',
  PENDING: 'pending',
  REJECTED: 'rejected',
  SUSPENDED: 'suspended',
};

const CNIC_TO_UI = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
};

/** @param {string|null|undefined} iso */
function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' });
}

/**
 * @param {object|null} profile
 */
export function mapLandlordRow(profile) {
  if (!profile) return null;

  const user = profile.user ?? {};
  let status = VERIFICATION_TO_UI[profile.verificationStatus] ?? 'pending';
  if (user.status === 'SUSPENDED') {
    status = 'suspended';
  }

  const cnicFrontUrl = resolveMediaUrl(profile.cnicFrontUrl);
  const cnicBackUrl = resolveMediaUrl(profile.cnicBackUrl);
  const ownershipProofUrl = resolveMediaUrl(profile.ownershipProofUrl);

  return {
    id: user.id ?? profile.userId,
    userId: profile.userId,
    profileId: profile.id,
    name: profile.fullName ?? profile.businessName ?? user.email ?? 'Landlord',
    email: user.email ?? '',
    phone: profile.phone ?? '—',
    businessName: profile.businessName,
    city: profile.city ?? '—',
    listings: profile._count?.properties ?? 0,
    status,
    statusRaw: profile.verificationStatus,
    userStatus: user.status,
    cnicStatus: CNIC_TO_UI[profile.cnicStatus] ?? profile.cnicStatus?.toLowerCase?.(),
    cnicStatusRaw: profile.cnicStatus,
    badge: profile.verificationStatus === 'APPROVED' && user.status === 'ACTIVE',
    joined: formatDate(user.createdAt ?? profile.createdAt),
    verifiedAt: formatDate(profile.verifiedAt),
    cnicFrontUrl,
    cnicBackUrl,
    ownershipProofUrl,
    cnicFrontLabel: profile.cnicFrontUrl ? 'CNIC front' : null,
    cnicBackLabel: profile.cnicBackUrl ? 'CNIC back' : null,
    propertyProofLabel: profile.ownershipProofUrl ? 'Ownership proof' : null,
    hasDocuments: Boolean(cnicFrontUrl || cnicBackUrl || ownershipProofUrl),
    rejectionReason: profile.rejectionReason,
    cnicNumber: profile.cnicNumber,
    _raw: profile,
  };
}

/**
 * @param {object|null} profile
 */
export function mapLandlordDetail(profile) {
  const row = mapLandlordRow(profile);
  if (!row) return null;
  return {
    ...row,
    emailVerified: profile.user?.emailVerified,
    updatedAt: formatDate(profile.updatedAt),
  };
}

export default mapLandlordRow;
