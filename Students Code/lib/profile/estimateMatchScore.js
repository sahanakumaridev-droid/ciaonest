/**
 * Simple fit score for home AI recommendation cards (display only).
 *
 * @param {object} property — mapped listing card
 * @param {object|null|undefined} profile
 */
export function estimateMatchScore(property, profile) {
  let score = 70;

  const profileUniId = profile?.universityId != null ? Number(profile.universityId) : null;
  if (profileUniId) {
    const propertyUniIds = Array.isArray(property.universityIds) && property.universityIds.length
      ? property.universityIds.map(Number)
      : (property.universityId != null ? [Number(property.universityId)] : []);
    if (propertyUniIds.includes(profileUniId)) {
      score += 18;
    }
  }

  const budget = profile?.budget;
  if (budget && property.rent >= budget[0] && property.rent <= budget[1]) {
    score += 8;
  }

  if (property.verified) score += 4;

  return Math.min(98, score);
}

export default estimateMatchScore;
