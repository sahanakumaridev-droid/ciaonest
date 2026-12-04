'use strict';

/**
 * Landlord profile is complete when CNIC number and all verification documents are on file.
 * @param {object|null|undefined} profile
 */
function isLandlordProfileComplete(profile) {
  if (!profile) return false;

  return Boolean(
    profile.cnicNumber?.trim()
    && profile.cnicFrontUrl
    && profile.cnicBackUrl
    && profile.ownershipProofUrl,
  );
}

module.exports = {
  isLandlordProfileComplete,
};
