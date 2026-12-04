import { resolveMediaUrl } from '../mediaUrl.js';

const DEFAULT_ACCENT = '#1B3A5C';
const FALLBACK_AREA_IMAGE = '/cities/lahore.png';

/**
 * Local campus photos shipped in Students Code/public/universities/{slug}.png
 * Used when admin has not uploaded logo/thumbnail yet.
 * @param {string|null|undefined} slug
 */
function localUniversityAsset(slug) {
  if (!slug || typeof slug !== 'string') return null;
  const clean = slug.trim().toLowerCase();
  if (!/^[a-z0-9-]+$/.test(clean)) return null;
  return `/universities/${clean}.png`;
}

/**
 * Next public paths stay relative; upload paths go through the API origin.
 * @param {string|null|undefined} url
 * @param {string|null|undefined} slug
 */
function resolveUniversityMedia(url, slug) {
  if (typeof url === 'string') {
    const path = url.startsWith('/') ? url : `/${url}`;
    if (path.startsWith('/universities/') || path.startsWith('/cities/')) {
      return path;
    }
  }
  return resolveMediaUrl(url) || localUniversityAsset(slug) || null;
}

/**
 * @param {object} area
 * @param {object|string|null|undefined} city — city row or name string (legacy)
 */
function resolveAreaCardImage(area, city) {
  const areaImage = resolveMediaUrl(area?.thumbnailUrl);
  if (areaImage) return areaImage;

  const cityRow = typeof city === 'string' ? area?.city : city;
  const cityImage = resolveMediaUrl(cityRow?.thumbnailUrl ?? area?.city?.thumbnailUrl);
  if (cityImage) return cityImage;

  const slug = cityRow?.slug ?? area?.city?.slug;
  if (slug) return `/cities/${slug}.png`;

  return FALLBACK_AREA_IMAGE;
}

/**
 * @param {object} uni — API university row
 */
export function mapHomeUniversityCard(uni) {
  if (!uni?.id) return null;

  const areasText = (uni.areas ?? [])
    .map((a) => a.name)
    .filter(Boolean)
    .join(' · ');

  const image = resolveUniversityMedia(uni.thumbnailUrl, uni.slug);
  const logo = resolveUniversityMedia(uni.logoUrl, uni.slug);

  return {
    id: uni.id,
    name: uni.shortName || uni.name,
    fullName: uni.name,
    properties: uni.propertyCount ?? 0,
    logo,
    image,
    accent: uni.accentColor || DEFAULT_ACCENT,
    areas: areasText,
    href: `/properties?universityId=${uni.id}`,
  };
}

/**
 * @param {object} area — API area row
 * @param {object|string} city — featured city row or city name (legacy)
 */
export function mapHomeAreaCard(area, city) {
  if (!area?.id) return null;

  const uniLabels = (area.universities ?? [])
    .map((u) => u.shortName || u.name)
    .filter(Boolean)
    .join(' · ');

  const cityName =
    (typeof city === 'string' ? city : city?.name) || area.city?.name || '';
  const params = new URLSearchParams();
  if (cityName) params.set('city', cityName);
  params.set('area', area.name);

  return {
    id: area.id,
    name: area.name,
    slug: area.slug,
    cityName,
    image: resolveAreaCardImage(area, city),
    universities: uniLabels || 'Nearby campuses',
    listingLabel: null,
    href: `/properties?${params.toString()}`,
  };
}

/**
 * Pick the city highlighted on the home “Major Areas” section.
 *
 * @param {object[]} cities
 */
export function pickFeaturedCity(cities) {
  if (!cities?.length) return null;
  const sorted = [...cities].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  return (
    sorted.find((c) => c.slug === 'lahore')
    ?? sorted.find((c) => String(c.name).toLowerCase() === 'lahore')
    ?? sorted[0]
  );
}
