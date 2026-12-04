/**
 * Whether a student has enough profile data for personalized recommendations.
 *
 * @param {object|null|undefined} userOrProfile
 */
export function isStudentProfileComplete(userOrProfile) {
  if (!userOrProfile) return false;

  const universityId =
    userOrProfile.universityId ?? userOrProfile.studentProfile?.universityId ?? null;
  const phone = (userOrProfile.phone ?? userOrProfile.studentProfile?.phone ?? '').trim();

  return Boolean(universityId && phone);
}

export default isStudentProfileComplete;
