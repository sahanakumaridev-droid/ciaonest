/**
 * Map API property payloads ↔ landlord listings UI shape.
 */

import { resolveMediaUrl } from '../mediaUrl.js';
import { deriveOccupancyStatus } from '../occupancy.js';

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

export const GENDER_LABELS = {
  MALE: 'Male',
  FEMALE: 'Female',
  MIXED: 'Mixed',
};

export const UI_TO_GENDER_TYPE = Object.fromEntries(
  Object.entries(GENDER_LABELS).map(([api, ui]) => [ui, api]),
);

export const AMENITY_LABELS = {
  WIFI: 'WiFi',
  LAUNDRY: 'Laundry',
  MESS: 'Mess / Meal Service',
  AC: 'AC',
  PARKING: 'Parking',
  GENERATOR: 'Generator Backup',
  SECURITY: 'Security',
  STUDY_AREA: 'Study Room',
};

export const UI_TO_AMENITY = {
  WiFi: 'WIFI',
  Laundry: 'LAUNDRY',
  'Mess / Meal Service': 'MESS',
  Mess: 'MESS',
  AC: 'AC',
  Parking: 'PARKING',
  'Generator Backup': 'GENERATOR',
  Generator: 'GENERATOR',
  Security: 'SECURITY',
  'Study Room': 'STUDY_AREA',
  'Study Area': 'STUDY_AREA',
};

/** @param {string|null|undefined} iso */
function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' });
}

/**
 * @param {object|null} property
 */
export function mapPropertyListing(property) {
  if (!property) return null;

  const statusRaw = property.status ?? 'DRAFT';
  const media = (property.media ?? []).map((m) => ({
    id: m.id,
    url: resolveMediaUrl(m.url),
    type: m.type,
    sortOrder: m.sortOrder,
  }));

  return {
    id: property.id,
    title: property.title,
    slug: property.slug,
    type: PROPERTY_TYPE_LABELS[property.propertyType] ?? property.propertyType,
    propertyType: property.propertyType,
    city: property.city,
    area: property.area,
    address: property.address ?? '',
    latitude: property.latitude != null ? Number(property.latitude) : null,
    longitude: property.longitude != null ? Number(property.longitude) : null,
    rent: property.monthlyRent,
    rentFormatted: `PKR ${Number(property.monthlyRent ?? 0).toLocaleString()}`,
    totalRooms: property.totalRooms ?? 0,
    availableRooms: property.availableRooms ?? 0,
    views: property.viewCount ?? 0,
    leads: property.leadCount ?? 0,
    saves: property.saveCount ?? 0,
    status: statusRaw.toLowerCase(),
    statusRaw,
    submitted: formatDate(property.submittedAt ?? property.createdAt),
    updated: formatDate(property.updatedAt),
    rejectionReason: property.rejectionReason ?? null,
    coverImage: property.coverImage ?? media.find((m) => m.type === 'IMAGE' || !m.type)?.url ?? null,
    media,
    _raw: property,
  };
}

/**
 * Full detail for edit form (includes description, amenities, deposit).
 * @param {object|null} property
 */
export function mapPropertyDetail(property) {
  const base = mapPropertyListing(property);
  if (!base || !property) return null;

  const amenities = property.amenities ?? [];
  const facilityLabels = amenities.map((a) => {
    const key = typeof a === 'string' ? a : a.amenity ?? a;
    return AMENITY_LABELS[key] ?? key;
  });

  return {
    ...base,
    description: property.description ?? '',
    gender: GENDER_LABELS[property.genderType] ?? 'Mixed',
    deposit: property.securityDeposit != null ? String(property.securityDeposit) : '',
    facilities: facilityLabelsFromRaw(property),
  };
}

function facilityLabelsFromRaw(property) {
  const list = property.amenities ?? [];
  return list.map((a) => {
    const key = typeof a === 'string' ? a : a.amenity ?? a;
    return AMENITY_LABELS[key] ?? key;
  });
}

/**
 * React-hook-form default values from API property.
 * @param {ReturnType<typeof mapPropertyDetail>|null} property
 */
export function propertyToFormValues(property) {
  if (!property) {
    return null;
  }

  const rawIds = property._raw?.universityIds
    ?? property.universityIds
    ?? (
      property._raw?.universityId ?? property.universityId
        ? [property._raw?.universityId ?? property.universityId]
        : []
    );

  return {
    title: property.title ?? '',
    description: property.description ?? '',
    city: property.city ?? '',
    area: property.area ?? '',
    universityId: (Array.isArray(rawIds) ? rawIds : [])
      .map((id) => String(id))
      .filter(Boolean),
    address: property.address ?? property._raw?.address ?? '',
    latitude: property.latitude ?? property._raw?.latitude ?? '',
    longitude: property.longitude ?? property._raw?.longitude ?? '',
    type: property.type ?? 'Shared Room',
    gender: property.gender ?? 'Mixed',
    rent: property.rent != null ? String(property.rent) : '',
    deposit: property.deposit ?? '',
    totalRooms: String(property.totalRooms ?? 1),
    availableRooms: String(property.availableRooms ?? 0),
    facilities: property.facilities ?? facilityLabelsFromRaw(property._raw ?? property),
  };
}

/**
 * @param {string[]} facilities
 * @returns {{ amenities: string[], customAmenities: string[] }}
 */
function splitFacilities(facilities = []) {
  const amenities = [];
  const customAmenities = [];
  const seenCustom = new Set();

  for (const label of facilities) {
    const api = UI_TO_AMENITY[label];
    if (api) {
      if (!amenities.includes(api)) amenities.push(api);
      continue;
    }
    const custom = String(label ?? '').trim();
    if (!custom) continue;
    const key = custom.toLowerCase();
    if (seenCustom.has(key)) continue;
    seenCustom.add(key);
    customAmenities.push(custom);
  }

  return { amenities, customAmenities };
}

/**
 * Build POST/PATCH /properties payload from create form state.
 * @param {object} form
 * @param {Array<{ id: number, name: string }>} [universities]
 */
function buildPropertyPayload(form, universities = []) {
  const universityIds = [...new Set(
    (Array.isArray(form.universityId) ? form.universityId : [form.universityId])
      .map((id) => Number(id))
      .filter((id) => Number.isInteger(id) && id > 0),
  )];

  const selectedUnis = universityIds
    .map((id) => universities.find((u) => u.id === id))
    .filter(Boolean);

  return {
    title: form.title.trim(),
    description: form.description.trim(),
    propertyType: UI_TO_PROPERTY_TYPE[form.type] ?? 'SHARED_ROOM',
    genderType: UI_TO_GENDER_TYPE[form.gender] ?? 'MIXED',
    city: form.city.trim(),
    area: form.area.trim(),
    universityIds,
    universityId: universityIds[0] ?? null,
    nearestUniversity: selectedUnis.length
      ? selectedUnis.map((u) => u.shortName || u.name).join(', ')
      : null,
    address: form.address.trim(),
    latitude: Number(form.latitude),
    longitude: Number(form.longitude),
    monthlyRent: Number(form.rent),
    securityDeposit: form.deposit !== '' && form.deposit != null ? Number(form.deposit) : null,
    totalRooms: Number(form.totalRooms) || 1,
    availableRooms: Number(form.availableRooms) ?? 0,
    ...splitFacilities(form.facilities ?? []),
  };
}

/** @param {object} form @param {Array<{ id: number, name: string }>} [universities] */
export function toCreatePropertyPayload(form, universities = []) {
  return buildPropertyPayload(form, universities);
}

/** @param {object} form @param {Array<{ id: number, name: string }>} [universities] */
export function toUpdatePropertyPayload(form, universities = []) {
  return buildPropertyPayload(form, universities);
}

/** @param {{ totalRooms: number, availableRooms: number }} payload */
export function toVacancyPayload(payload) {
  const totalRooms = payload.totalRooms;
  const availableRooms = payload.availableRooms;
  return {
    totalRooms,
    availableRooms,
    occupancyStatus: deriveOccupancyStatus(totalRooms, availableRooms),
  };
}
