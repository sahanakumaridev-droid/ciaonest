import { resolveMediaUrl } from '../mediaUrl.js';

export const PROPERTY_TYPE_LABELS = {
  HOSTEL: 'Hostel',
  SHARED_ROOM: 'Shared Room',
  PRIVATE_ROOM: 'Private Room',
  APARTMENT: 'Apartment',
  PORTION: 'Portion',
  STUDIO: 'Studio',
  HOUSE: 'House',
  ROOM: 'Room',
};

export const UI_TO_PROPERTY_TYPE = Object.fromEntries(
  Object.entries(PROPERTY_TYPE_LABELS).map(([api, ui]) => [ui, api]),
);

/** @param {string|null|undefined} iso */
function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' });
}

/**
 * UI status key for badges / table filters.
 * @param {object} property
 */
function mapUiStatus(property) {
  const status = property.status ?? 'DRAFT';
  if (status === 'REPORTED') return 'reported';
  if (status === 'ARCHIVED') return 'archived';
  if (status === 'REJECTED') return 'rejected';
  if (status === 'PENDING') return 'pending';
  if (status === 'ACTIVE' && property.isFeatured) return 'featured';
  if (status === 'ACTIVE') return 'active';
  if (status === 'DRAFT') return 'draft';
  return status.toLowerCase();
}

/**
 * @param {object|null} property
 */
export function mapPropertyRow(property) {
  if (!property) return null;

  const landlordUser = property.landlord ?? {};
  const landlordName = landlordUser.fullName ?? landlordUser.businessName ?? 'Landlord';

  const media = (property.media ?? []).map((m) => ({
    id: m.id,
    url: resolveMediaUrl(m.url),
    type: m.type,
    sortOrder: m.sortOrder,
  }));

  const statusRaw = property.status ?? 'DRAFT';
  const pendingReports = Array.isArray(property.pendingReports) ? property.pendingReports : [];

  return {
    id: property.id,
    title: property.title,
    slug: property.slug,
    type: PROPERTY_TYPE_LABELS[property.propertyType] ?? property.propertyType,
    propertyType: property.propertyType,
    city: property.city,
    area: property.area,
    address: property.address ?? '',
    landlord: landlordName,
    landlordId: property.landlordId,
    landlordEmail: landlordUser.email ?? '',
    landlordPhone: landlordUser.phone ?? '',
    rent: property.monthlyRent,
    rentFormatted: `PKR ${Number(property.monthlyRent ?? 0).toLocaleString()}`,
    bedrooms: property.totalRooms ?? 0,
    availableRooms: property.availableRooms ?? 0,
    status: mapUiStatus(property),
    statusRaw,
    featured: Boolean(property.isFeatured && statusRaw === 'ACTIVE'),
    isFeatured: Boolean(property.isFeatured),
    reportCount: property.reportCount ?? 0,
    pendingReports,
    pendingReportCount: pendingReports.length,
    reportReason: statusRaw === 'REPORTED' ? property.rejectionReason ?? '' : '',
    rejectionReason: property.rejectionReason ?? null,
    submitted: formatDate(property.submittedAt ?? property.createdAt),
    approvedAt: formatDate(property.approvedAt),
    archivedAt: formatDate(property.archivedAt),
    views: property.viewCount ?? 0,
    saves: property.saveCount ?? 0,
    leads: property.leadCount ?? 0,
    coverImage: resolveMediaUrl(property.coverImage ?? media[0]?.url),
    media,
    latitude: property.latitude,
    longitude: property.longitude,
    _raw: property,
  };
}

/**
 * @param {object|null} property
 */
export function mapPropertyDetail(property) {
  const row = mapPropertyRow(property);
  if (!row || !property) return null;

  const amenities = (property.amenities ?? []).map((a) => {
    const key = typeof a === 'string' ? a : a.amenity ?? a;
    return key;
  });

  return {
    ...row,
    description: property.description ?? '',
    genderType: property.genderType,
    occupancyStatus: property.occupancyStatus,
    securityDeposit: property.securityDeposit,
    amenities,
    university: property.university?.name ?? property.nearestUniversity ?? null,
    universities: Array.isArray(property.universities)
      ? property.universities.map((u) => u.shortName || u.name).filter(Boolean)
      : [],
    universityIds: Array.isArray(property.universityIds) ? property.universityIds : [],
    averageRating: property.averageRating,
    reviewCount: property.reviewCount,
  };
}

export default mapPropertyRow;
