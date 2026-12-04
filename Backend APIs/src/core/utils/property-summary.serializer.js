'use strict';

/**
 * Compact property shape for nested responses (bookings, leads, threads).
 * @param {object|null} property
 */
function serializePropertySummary(property) {
  if (!property) return null;

  const landlord = property.landlord
    ? {
        id: property.landlord.id,
        fullName: property.landlord.landlordProfile?.fullName ?? null,
        businessName: property.landlord.landlordProfile?.businessName ?? null,
      }
    : null;

  const cover =
    property.media?.find((m) => m.type === 'IMAGE' || !m.type)?.url
    ?? null;

  return {
    id: property.id,
    landlordId: property.landlordId,
    title: property.title,
    slug: property.slug,
    propertyType: property.propertyType,
    city: property.city,
    area: property.area,
    address: property.address ?? null,
    monthlyRent: Number(property.monthlyRent),
    totalRooms: property.totalRooms ?? null,
    availableRooms: property.availableRooms ?? null,
    status: property.status,
    coverImageUrl: cover,
    landlord,
  };
}

module.exports = { serializePropertySummary };
