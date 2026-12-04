/**
 * Map GET /landlords/me profile to landlord portal UI shape.
 */

import { resolveMediaUrl } from '../mediaUrl.js';

/**
 * @param {object|null} profile
 */
export function mapLandlordProfile(profile) {
  if (!profile) return null;

  const hasCnic = Boolean(
    profile.cnicNumber
    && profile.cnicFrontUrl
    && profile.cnicBackUrl
    && profile.ownershipProofUrl,
  );
  const verificationStatus = profile.verificationStatus ?? 'PENDING';
  const cnicStatus = profile.cnicStatus ?? 'PENDING';

  return {
    id: profile.id,
    userId: profile.userId,
    fullName: profile.fullName ?? '',
    phone: profile.phone ?? '',
    businessName: profile.businessName ?? '',
    city: profile.city ?? '',
    cnicNumber: profile.cnicNumber ?? '',
    avatarUrl: profile.avatarUrl
      ? `${resolveMediaUrl(profile.avatarUrl)}?v=${new Date(profile.updatedAt ?? Date.now()).getTime()}`
      : null,
    email: profile.user?.email ?? '',
    userStatus: profile.user?.status ?? null,
    verificationStatus,
    cnicStatus,
    verified: verificationStatus === 'APPROVED',
    rejectionReason: profile.rejectionReason ?? null,
    verifiedAt: profile.verifiedAt ?? null,
    createdAt: profile.createdAt ?? null,
    documents: {
      cnicFront: profile.cnicFrontUrl ?? null,
      cnicBack: profile.cnicBackUrl ?? null,
      ownershipProof: profile.ownershipProofUrl ?? null,
    },
    hasCnicUploaded: hasCnic,
    profileComplete: profile.profileComplete ?? hasCnic,
    notificationPrefs: profile.notificationPrefs ?? {
      email: true,
      sms: false,
      leads: true,
      messages: true,
    },
  };
}

/**
 * Build verification timeline steps for the UI.
 * @param {ReturnType<typeof mapLandlordProfile>} profile
 */
export function buildVerificationSteps(profile) {
  if (!profile) {
    return [
      { label: 'Account created', done: false, date: '—' },
      { label: 'Profile documents uploaded', done: false, date: 'Pending' },
      { label: 'Admin review', done: false, date: 'Waiting' },
      { label: 'Verified Landlord badge', done: false, date: '—' },
    ];
  }

  const createdDate = profile.createdAt
    ? new Date(profile.createdAt).toLocaleDateString('en-PK', { month: 'short', day: 'numeric', year: 'numeric' })
    : 'Complete';

  const cnicDate = profile.hasCnicUploaded ? 'Uploaded' : 'Pending';
  const reviewDone = profile.cnicStatus === 'APPROVED' || profile.verified;
  const reviewDate = profile.verified
    ? 'Approved'
    : profile.cnicStatus === 'REJECTED'
      ? 'Rejected — re-upload required'
      : profile.hasCnicUploaded
        ? 'In progress'
        : 'Waiting for documents';

  return [
    { label: 'Account created', done: true, date: createdDate },
    { label: 'Profile documents uploaded', done: profile.hasCnicUploaded, date: cnicDate },
    { label: 'Admin review', done: reviewDone, date: reviewDate },
    {
      label: 'Verified Landlord badge',
      done: profile.verified,
      date: profile.verified ? 'Active' : '—',
    },
  ];
}
