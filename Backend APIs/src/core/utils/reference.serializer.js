'use strict';

/**
 * @param {object} city
 */
function serializeCity(city) {
  return {
    id: city.id,
    name: city.name,
    slug: city.slug,
    phase: city.phase,
    isActive: city.isActive,
    thumbnailUrl: city.thumbnailUrl ?? null,
    description: city.description ?? null,
    sortOrder: city.sortOrder ?? 0,
    createdAt: city.createdAt,
    updatedAt: city.updatedAt,
    areaCount: city._count?.areas,
    universityCount: city._count?.universities,
  };
}

/**
 * @param {object} area
 */
function serializeArea(area) {
  const uniLinks = area.universities ?? [];
  return {
    id: area.id,
    cityId: area.cityId,
    name: area.name,
    slug: area.slug,
    thumbnailUrl: area.thumbnailUrl ?? null,
    description: area.description ?? null,
    isActive: area.isActive,
    isFeatured: Boolean(area.isFeatured),
    sortOrder: area.sortOrder ?? 0,
    createdAt: area.createdAt,
    updatedAt: area.updatedAt,
    city: area.city
      ? {
          id: area.city.id,
          name: area.city.name,
          slug: area.city.slug,
          thumbnailUrl: area.city.thumbnailUrl ?? null,
        }
      : undefined,
    universityIds: uniLinks.map((l) => l.universityId ?? l.university?.id).filter(Boolean),
    universities: uniLinks
      .map((l) => l.university)
      .filter(Boolean)
      .map((u) => ({ id: u.id, name: u.name, shortName: u.shortName, slug: u.slug })),
  };
}

/**
 * @param {object} row
 */
function serializeUniversity(row) {
  const areaLinks = row.areas ?? [];
  const areas = areaLinks
    .map((l) => l.area)
    .filter(Boolean)
    .map((a) => ({ id: a.id, name: a.name, slug: a.slug }));

  return {
    id: row.id,
    name: row.name,
    shortName: row.shortName ?? null,
    slug: row.slug,
    cityId: row.cityId ?? null,
    city: row.city?.name ?? null,
    logoUrl: row.logoUrl ?? null,
    thumbnailUrl: row.thumbnailUrl ?? null,
    accentColor: row.accentColor ?? null,
    accentColorAuto: Boolean(row.accentColorAuto),
    isActive: row.isActive,
    isFeatured: Boolean(row.isFeatured),
    sortOrder: row.sortOrder ?? 0,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    areaIds: areaLinks.map((l) => l.areaId ?? l.area?.id).filter(Boolean),
    areas,
    propertyCount: row._count?.propertyUniversities ?? row._count?.properties ?? 0,
    studentCount: row._count?.students,
  };
}

module.exports = { serializeCity, serializeArea, serializeUniversity };
