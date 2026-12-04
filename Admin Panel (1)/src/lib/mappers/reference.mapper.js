/**
 * @param {object} row
 */
export function mapCity(row) {
  return {
    id: row.id,
    name: row.name ?? '',
    slug: row.slug ?? '',
    phase: row.phase ?? 1,
    isActive: Boolean(row.isActive),
    thumbnailUrl: row.thumbnailUrl ?? null,
    description: row.description ?? '',
    sortOrder: row.sortOrder ?? 0,
    areaCount: row.areaCount ?? 0,
    universityCount: row.universityCount ?? 0,
  };
}

/**
 * @param {object} row
 */
export function mapArea(row) {
  return {
    id: row.id,
    cityId: row.cityId,
    name: row.name ?? '',
    slug: row.slug ?? '',
    thumbnailUrl: row.thumbnailUrl ?? null,
    description: row.description ?? '',
    isActive: Boolean(row.isActive),
    isFeatured: Boolean(row.isFeatured),
    sortOrder: row.sortOrder ?? 0,
    universityIds: row.universityIds ?? [],
    universities: row.universities ?? [],
    cityName: row.city?.name ?? '',
  };
}

/**
 * @param {object} row
 */
export function mapUniversity(row) {
  return {
    id: row.id,
    name: row.name ?? '',
    shortName: row.shortName ?? '',
    slug: row.slug ?? '',
    cityId: row.cityId ?? null,
    city: row.city ?? '',
    logoUrl: row.logoUrl ?? null,
    thumbnailUrl: row.thumbnailUrl ?? null,
    accentColor: row.accentColor ?? '#1B3A5C',
    accentColorAuto: Boolean(row.accentColorAuto),
    isActive: Boolean(row.isActive),
    isFeatured: Boolean(row.isFeatured),
    sortOrder: row.sortOrder ?? 0,
    areaIds: row.areaIds ?? [],
    areas: row.areas ?? [],
    propertyCount: row.propertyCount ?? 0,
    studentCount: row.studentCount ?? 0,
  };
}

/**
 * @param {string} name
 */
export function slugFromName(name) {
  return String(name)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * @param {object} row
 */
export function mapHomeTestimonial(row) {
  return {
    id: row.id,
    name: row.name ?? '',
    universityLabel: row.universityLabel ?? '',
    body: row.body ?? '',
    rating: row.rating ?? 5,
    avatarInitials: row.avatarInitials ?? '',
    avatarUrl: row.avatarUrl ?? null,
    isActive: Boolean(row.isActive),
    sortOrder: row.sortOrder ?? 0,
  };
}
