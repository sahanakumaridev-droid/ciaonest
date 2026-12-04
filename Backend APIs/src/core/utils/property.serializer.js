'use strict';

/** @param {unknown} raw */
function normalizeCustomAmenities(raw) {
  if (raw == null || raw === '') return [];
  if (Array.isArray(raw)) {
    return raw
      .filter((item) => typeof item === 'string')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return normalizeCustomAmenities(parsed);
    } catch {
      return [];
    }
  }
  return [];
}

/** Valid JSON array for Prisma/MySQL JSON column writes. @param {unknown} raw */
function customAmenitiesForDb(raw) {
  return normalizeCustomAmenities(raw);
}

/**
 * Normalize Prisma Property (Decimal, relations) for JSON responses.
 * @param {object|null} property
 * @param {{ isSaved?: boolean, hideLandlordContact?: boolean }} [options]
 */
function serializeProperty(property, options = {}) {
  if (!property) return null;

  const hideContact = Boolean(options.hideLandlordContact);

  const enumAmenities = (property.amenities ?? []).map((a) => a.amenity ?? a);
  const customAmenities = normalizeCustomAmenities(property.customAmenities);
  const amenities = [...enumAmenities, ...customAmenities];
  const media = (property.media ?? []).map((m) => ({
    id: m.id,
    type: m.type,
    url: m.url,
    sortOrder: m.sortOrder,
  }));

  const landlord = property.landlord
    ? {
        id: property.landlord.id,
        email: hideContact ? null : (property.landlord.email ?? null),
        fullName: property.landlord.landlordProfile?.fullName ?? null,
        phone: hideContact ? null : (property.landlord.landlordProfile?.phone ?? null),
        verificationStatus: property.landlord.landlordProfile?.verificationStatus ?? null,
      }
    : null;

  const universities = (property.universities ?? [])
    .map((link) => link.university ?? link)
    .filter((uni) => uni?.id != null);

  const universityIds = universities.map((uni) => uni.id);
  const primaryUniversity = universities[0] ?? property.university ?? null;
  const nearestUniversity = property.nearestUniversity
    || (universities.length
      ? universities.map((uni) => uni.shortName || uni.name).filter(Boolean).join(', ')
      : null);

  return {
    id: property.id,
    landlordId: property.landlordId,
    universityId: primaryUniversity?.id ?? property.universityId ?? null,
    universityIds,
    title: property.title,
    slug: property.slug,
    description: property.description,
    propertyType: property.propertyType,
    genderType: property.genderType,
    city: property.city,
    area: property.area,
    address: property.address,
    nearestUniversity,
    distanceKm: property.distanceKm != null ? Number(property.distanceKm) : null,
    monthlyRent: Number(property.monthlyRent),
    securityDeposit: property.securityDeposit != null ? Number(property.securityDeposit) : null,
    totalRooms: property.totalRooms,
    availableRooms: property.availableRooms,
    occupancyStatus: property.occupancyStatus,
    status: property.status,
    isFeatured: property.isFeatured,
    reportCount: property.reportCount ?? 0,
    pendingReports: Array.isArray(property.pendingReports) ? property.pendingReports : [],
    rejectionReason: property.rejectionReason,
    latitude: property.latitude != null ? Number(property.latitude) : null,
    longitude: property.longitude != null ? Number(property.longitude) : null,
    viewCount: property.viewCount,
    saveCount: property.saveCount,
    leadCount: property.leadCount,
    averageRating: property.averageRating != null ? Number(property.averageRating) : null,
    reviewCount: property.reviewCount,
    submittedAt: property.submittedAt,
    approvedAt: property.approvedAt,
    archivedAt: property.archivedAt,
    createdAt: property.createdAt,
    updatedAt: property.updatedAt,
    amenities,
    media,
    coverImage: media.find((m) => m.type === 'IMAGE')?.url ?? null,
    university: primaryUniversity,
    universities,
    landlord,
    ...(options.isSaved !== undefined ? { isSaved: options.isSaved } : {}),
  };
}

module.exports = { serializeProperty, normalizeCustomAmenities, customAmenitiesForDb };
