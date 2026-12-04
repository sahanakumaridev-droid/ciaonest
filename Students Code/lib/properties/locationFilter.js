/**
 * Parse labels like "Gulberg, Lahore" into separate area and city.
 *
 * @param {string} [label]
 * @returns {{ area: string, city: string }}
 */
export function parseLocationLabel(label) {
  const raw = (label ?? '').trim();
  if (!raw) return { area: '', city: '' };

  const commaIdx = raw.lastIndexOf(',');
  if (commaIdx === -1) return { area: raw, city: '' };

  return {
    area: raw.slice(0, commaIdx).trim(),
    city: raw.slice(commaIdx + 1).trim(),
  };
}

/**
 * Normalize browse filters so API queries use separate city + area names.
 *
 * @param {{ city?: string, area?: string }} filters
 * @returns {{ city: string, area: string }}
 */
export function normalizeLocationFilters(filters) {
  const explicitCity = (filters.city ?? '').trim();
  const areaRaw = (filters.area ?? '').trim();

  if (!areaRaw) {
    return { city: explicitCity, area: '' };
  }

  const parsed = parseLocationLabel(areaRaw);
  if (parsed.city) {
    return {
      city: explicitCity || parsed.city,
      area: parsed.area,
    };
  }

  return { city: explicitCity, area: areaRaw };
}
