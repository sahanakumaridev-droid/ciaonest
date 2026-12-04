import { resolveMediaUrl } from '../mediaUrl.js';

const PROPERTY_TYPE_TO_ROOM = {
  HOSTEL: 'hostel',
  SHARED_ROOM: 'shared',
  PRIVATE_ROOM: 'private',
  APARTMENT: 'apartment',
  PORTION: 'apartment',
  STUDIO: 'apartment',
  HOUSE: 'apartment',
  ROOM: 'shared',
};

const GENDER_TO_UI = {
  MALE: 'boys',
  FEMALE: 'girls',
  MIXED: 'coed',
};

const AMENITY_LABELS = {
  WIFI: 'WiFi',
  LAUNDRY: 'Laundry',
  MESS: 'Mess / Meal Service',
  AC: 'AC',
  PARKING: 'Parking',
  GENERATOR: 'Generator Backup',
  SECURITY: 'Security',
  STUDY_AREA: 'Study Room',
};

const PROPERTY_TYPE_LABELS = {
  HOSTEL: 'Hostel',
  SHARED_ROOM: 'Shared room',
  PRIVATE_ROOM: 'Private room',
  APARTMENT: 'Apartment',
  PORTION: 'Portion',
  STUDIO: 'Studio',
  HOUSE: 'House',
  ROOM: 'Room',
};

const GENDER_LABELS = {
  MALE: 'Male students',
  FEMALE: 'Female students',
  MIXED: 'Mixed (co-ed)',
};

const OCCUPANCY_LABELS = {
  AVAILABLE: 'Rooms available',
  ALMOST_FULL: 'Almost full',
  FULLY_OCCUPIED: 'Fully occupied',
};

/**
 * @param {object|null} property — API serialized property
 */
export function mapPropertyListingCard(property) {
  if (!property?.id) return null;

  const universities = Array.isArray(property.universities) && property.universities.length
    ? property.universities
    : (property.university ? [property.university] : []);
  const universityIds = Array.isArray(property.universityIds) && property.universityIds.length
    ? property.universityIds
    : universities.map((u) => u.id).filter(Boolean);
  const uni = universities[0] ?? property.university ?? null;
  const universityShortLabels = universities
    .map((u) => u.shortName || u.name)
    .filter(Boolean);
  const universityName =
    universityShortLabels[0]
    || property.nearestUniversity
    || null;
  const universityShort = universityShortLabels.length > 1
    ? `${universityShortLabels[0]} +${universityShortLabels.length - 1}`
    : universityName;
  const universityLabel = universityShortLabels.length
    ? universityShortLabels.join(', ')
    : (property.nearestUniversity ?? '');
  const landlordVerified = property.landlord?.verificationStatus === 'APPROVED';

  const facilities = (property.amenities ?? []).map((a) => {
    const key = typeof a === 'string' ? a : a.amenity ?? a;
    return AMENITY_LABELS[key] ?? key;
  });

  const mediaItems = Array.isArray(property.media) ? property.media : [];
  const imageMedia = mediaItems
    .filter((m) => m.type === 'IMAGE' || !m.type)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  const videoMedia = mediaItems
    .filter((m) => m.type === 'VIDEO')
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

  const cover = resolveMediaUrl(property.coverImage ?? imageMedia[0]?.url) || null;

  const images = imageMedia
    .map((m) => resolveMediaUrl(m.url))
    .filter(Boolean);

  const videos = videoMedia
    .map((m) => resolveMediaUrl(m.url))
    .filter(Boolean);

  return {
    id: property.id,
    slug: property.slug,
    title: property.title,
    rent: Number(property.monthlyRent ?? 0),
    deposit: property.securityDeposit != null ? Number(property.securityDeposit) : null,
    location: [property.area, property.city].filter(Boolean).join(', '),
    city: property.city ?? '',
    area: property.area ?? '',
    address: property.address ?? '',
    university: universityLabel,
    universityShort,
    universityId: uni?.id ?? property.universityId ?? null,
    universityIds,
    universities,
    distanceKm: property.distanceKm != null ? Number(property.distanceKm) : null,
    image: cover,
    images,
    videos,
    rating: Number(property.averageRating ?? 0),
    reviews: property.reviewCount ?? 0,
    verified: landlordVerified,
    landlordName:
      property.landlord?.fullName
      ?? property.landlord?.businessName
      ?? null,
    landlordEmail: property.landlord?.email ?? null,
    landlordPhone: property.landlord?.phone ?? null,
    featured: Boolean(property.isFeatured),
    isSaved: Boolean(property.isSaved),
    facilities,
    rooms: property.totalRooms ?? 0,
    availableRooms: property.availableRooms ?? 0,
    roomType: PROPERTY_TYPE_TO_ROOM[property.propertyType] ?? 'apartment',
    propertyTypeLabel: PROPERTY_TYPE_LABELS[property.propertyType] ?? property.propertyType,
    gender: GENDER_TO_UI[property.genderType] ?? 'coed',
    genderLabel: GENDER_LABELS[property.genderType] ?? 'Mixed',
    occupancyLabel: OCCUPANCY_LABELS[property.occupancyStatus] ?? null,
    lat: property.latitude != null ? Number(property.latitude) : null,
    lng: property.longitude != null ? Number(property.longitude) : null,
    addedAt: property.createdAt,
    _raw: property,
  };
}

/** @param {object|null} property — raw API payload or already-mapped detail */
export function mapPropertyDetail(property) {
  if (!property?.id) return null;
  if (Array.isArray(property.facilities) && Array.isArray(property.images)) {
    return {
      ...property,
      videos: Array.isArray(property.videos) ? property.videos : [],
    };
  }
  return mapPropertyListingCard(property);
}

export default mapPropertyListingCard;
