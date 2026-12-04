'use strict';

const prisma = require('../../config/database');
const logger = require('../../config/logger');
const { getStudentAppUrl } = require('./app-url.helper');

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
  MALE: 'male students',
  FEMALE: 'female students',
  MIXED: 'mixed (co-ed) students',
};

/**
 * @param {string} path
 */
function normalizePagePath(path) {
  const trimmed = String(path ?? '').trim();
  if (!trimmed) return '/';
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
}

/**
 * Strip HTML / collapse whitespace for meta text.
 * @param {unknown} html
 * @param {number} [maxLen]
 */
function plainText(html, maxLen = 160) {
  const text = String(html ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen - 1).trim()}…`;
}

/**
 * @param {object} property — Prisma property (with media / universities optional)
 * @returns {string|null}
 */
function resolveCoverImage(property) {
  const media = Array.isArray(property.media) ? property.media : [];
  const image = media
    .filter((m) => !m.type || m.type === 'IMAGE')
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))[0];
  return image?.url ?? null;
}

/**
 * @param {object} property
 * @returns {string}
 */
function universityLabel(property) {
  const links = property.universities ?? [];
  const names = links
    .map((link) => link.university ?? link)
    .map((u) => u?.shortName || u?.name)
    .filter(Boolean);
  if (names.length) return names.join(', ');
  return property.nearestUniversity || property.university?.shortName || property.university?.name || '';
}

/**
 * Build SEO + JSON-LD payload for a property listing page.
 * @param {object} property
 */
function buildPropertySeoPayload(property) {
  const slug = String(property.slug ?? '').trim();
  if (!slug) {
    throw new Error('Property slug is required to build SEO');
  }

  const title = String(property.title ?? '').trim() || 'Student housing';
  const city = String(property.city ?? '').trim();
  const area = String(property.area ?? '').trim();
  const location = [area, city].filter(Boolean).join(', ');
  const typeLabel = PROPERTY_TYPE_LABELS[property.propertyType] ?? property.propertyType ?? 'Housing';
  const genderLabel = GENDER_LABELS[property.genderType] ?? null;
  const uni = universityLabel(property);
  const rent = property.monthlyRent != null ? Number(property.monthlyRent) : null;
  const rentText = rent != null && Number.isFinite(rent)
    ? `PKR ${Math.round(rent).toLocaleString('en-PK')}/month`
    : null;

  const descParts = [
    plainText(property.description, 110) || `${typeLabel} for students on CiaoNest`,
    location ? `Located in ${location}` : null,
    uni ? `Near ${uni}` : null,
    rentText ? `from ${rentText}` : null,
    genderLabel ? `Ideal for ${genderLabel}` : null,
  ].filter(Boolean);

  let metaDescription = `${descParts.join('. ')}.`;
  if (metaDescription.length > 160) {
    metaDescription = `${metaDescription.slice(0, 157).trim()}…`;
  }

  const metaTitle = `${title} | ${location || 'Student Housing'} | CiaoNest`.slice(0, 70);
  const keywords = [
    title,
    typeLabel,
    area,
    city,
    uni,
    'student housing',
    'CiaoNest',
    'Pakistan',
    genderLabel,
  ]
    .filter(Boolean)
    .join(', ');

  const pagePath = normalizePagePath(`/properties/${slug}`);
  const baseUrl = getStudentAppUrl();
  const canonicalUrl = `${baseUrl}${pagePath}`;
  const coverImage = resolveCoverImage(property);
  const isPublic = property.status === 'ACTIVE';

  const address = {
    '@type': 'PostalAddress',
    addressLocality: area || city || undefined,
    addressRegion: city || undefined,
    streetAddress: property.address || undefined,
    addressCountry: 'PK',
  };

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Accommodation',
    name: title,
    description: metaDescription,
    url: canonicalUrl,
    ...(coverImage ? { image: [coverImage] } : {}),
    address,
    ...(property.latitude != null && property.longitude != null
      ? {
          geo: {
            '@type': 'GeoCoordinates',
            latitude: Number(property.latitude),
            longitude: Number(property.longitude),
          },
        }
      : {}),
    ...(rent != null && Number.isFinite(rent)
      ? {
          offers: {
            '@type': 'Offer',
            price: Math.round(rent),
            priceCurrency: 'PKR',
            availability: (property.availableRooms ?? 0) > 0
              ? 'https://schema.org/InStock'
              : 'https://schema.org/SoldOut',
            url: canonicalUrl,
          },
        }
      : {}),
    ...(uni
      ? {
          additionalProperty: [
            {
              '@type': 'PropertyValue',
              name: 'Nearby university',
              value: uni,
            },
          ],
        }
      : {}),
  };

  const breadcrumbJson = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: baseUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Properties',
        item: `${baseUrl}/properties`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: title,
        item: canonicalUrl,
      },
    ],
  };

  return {
    pagePath,
    metaTitle,
    metaDescription,
    metaKeywords: keywords,
    canonicalUrl,
    ogTitle: metaTitle,
    ogDescription: metaDescription,
    ogImage: coverImage,
    ogType: 'website',
    twitterCard: 'summary_large_image',
    twitterTitle: metaTitle,
    twitterDescription: metaDescription,
    twitterImage: coverImage,
    schemaType: 'Accommodation',
    structuredData,
    breadcrumbJson,
    robotsIndex: isPublic,
    robotsFollow: true,
    isActive: true,
  };
}

/**
 * Upsert SEO row for a property. Safe to call after create/update/media.
 * @param {object} property
 * @param {{ previousSlug?: string|null }} [options]
 */
async function syncPropertySeo(property, options = {}) {
  if (!property?.slug) return null;

  try {
    const payload = buildPropertySeoPayload(property);
    const previousSlug = options.previousSlug?.trim();

    if (previousSlug && previousSlug !== property.slug) {
      const oldPath = normalizePagePath(`/properties/${previousSlug}`);
      await prisma.seoPageMetadata.deleteMany({ where: { pagePath: oldPath } }).catch(() => {});
    }

    const row = await prisma.seoPageMetadata.upsert({
      where: { pagePath: payload.pagePath },
      create: payload,
      update: {
        metaTitle: payload.metaTitle,
        metaDescription: payload.metaDescription,
        metaKeywords: payload.metaKeywords,
        canonicalUrl: payload.canonicalUrl,
        ogTitle: payload.ogTitle,
        ogDescription: payload.ogDescription,
        ogImage: payload.ogImage,
        ogType: payload.ogType,
        twitterCard: payload.twitterCard,
        twitterTitle: payload.twitterTitle,
        twitterDescription: payload.twitterDescription,
        twitterImage: payload.twitterImage,
        schemaType: payload.schemaType,
        structuredData: payload.structuredData,
        breadcrumbJson: payload.breadcrumbJson,
        robotsIndex: payload.robotsIndex,
        robotsFollow: payload.robotsFollow,
        isActive: payload.isActive,
      },
    });

    return row;
  } catch (error) {
    logger.warn('syncPropertySeo failed', {
      slug: property.slug,
      error: error.message,
    });
    return null;
  }
}

/**
 * Soft-disable SEO when a listing is archived/rejected.
 * @param {string} slug
 */
async function deactivatePropertySeo(slug) {
  if (!slug) return;
  const pagePath = normalizePagePath(`/properties/${slug}`);
  try {
    await prisma.seoPageMetadata.updateMany({
      where: { pagePath },
      data: { isActive: false, robotsIndex: false },
    });
  } catch (error) {
    logger.warn('deactivatePropertySeo failed', { slug, error: error.message });
  }
}

/**
 * Remove SEO row (e.g. hard delete listing).
 * @param {string} slug
 */
async function removePropertySeo(slug) {
  if (!slug) return;
  const pagePath = normalizePagePath(`/properties/${slug}`);
  try {
    await prisma.seoPageMetadata.deleteMany({ where: { pagePath } });
  } catch (error) {
    logger.warn('removePropertySeo failed', { slug, error: error.message });
  }
}

module.exports = {
  buildPropertySeoPayload,
  syncPropertySeo,
  deactivatePropertySeo,
  removePropertySeo,
  plainText,
  normalizePagePath,
};
