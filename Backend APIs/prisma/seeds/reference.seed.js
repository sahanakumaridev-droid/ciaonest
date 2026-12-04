'use strict';

const { slugify } = require('../../src/core/utils/slug');

const CITIES = [
  { name: 'Islamabad', phase: 1, sortOrder: 1 },
  { name: 'Rawalpindi', phase: 1, sortOrder: 2 },
  { name: 'Lahore', phase: 1, sortOrder: 3 },
  { name: 'Karachi', phase: 1, sortOrder: 4 },
  { name: 'Faisalabad', phase: 2, sortOrder: 5 },
  { name: 'Multan', phase: 2, sortOrder: 6 },
  { name: 'Peshawar', phase: 2, sortOrder: 7 },
];

const UNIVERSITIES = [
  { name: 'National University of Sciences and Technology', shortName: 'NUST', city: 'Islamabad', isFeatured: true },
  { name: 'COMSATS University Islamabad', shortName: 'COMSATS', city: 'Islamabad', isFeatured: true },
  { name: 'FAST National University', shortName: 'FAST', city: 'Islamabad', isFeatured: true },
  { name: 'Quaid-i-Azam University', shortName: 'QAU', city: 'Islamabad', isFeatured: true },
  { name: 'International Islamic University', shortName: 'IIUI', city: 'Islamabad', isFeatured: true },
  { name: 'University of the Punjab', shortName: 'PU', city: 'Lahore', isFeatured: true },
  { name: 'Lahore University of Management Sciences', shortName: 'LUMS', city: 'Lahore' },
  { name: 'University of Karachi', shortName: 'KU', city: 'Karachi' },
];

const AREAS = [
  { city: 'Lahore', name: 'Model Town', universities: ['PU'] },
  { city: 'Lahore', name: 'Gulberg', universities: ['LUMS'] },
  { city: 'Lahore', name: 'Johar Town', universities: ['PU', 'LUMS'] },
  { city: 'Islamabad', name: 'H-8', universities: ['NUST', 'QAU'] },
  { city: 'Islamabad', name: 'Sector F-7', universities: ['QAU', 'IIUI'] },
];

/**
 * @param {import('@prisma/client').PrismaClient} prisma
 */
async function seedReference(prisma) {
  const cityBySlug = new Map();

  for (const city of CITIES) {
    const slug = slugify(city.name);
    const row = await prisma.city.upsert({
      where: { slug },
      create: {
        name: city.name,
        slug,
        phase: city.phase,
        isActive: true,
        sortOrder: city.sortOrder,
      },
      update: {
        name: city.name,
        phase: city.phase,
        isActive: true,
        sortOrder: city.sortOrder,
      },
    });
    cityBySlug.set(slug, row);
  }

  const uniBySlug = new Map();
  for (const uni of UNIVERSITIES) {
    const slug = slugify(uni.shortName ?? uni.name);
    const city = cityBySlug.get(slugify(uni.city));
    const row = await prisma.university.upsert({
      where: { slug },
      create: {
        name: uni.name,
        shortName: uni.shortName,
        cityId: city?.id ?? null,
        slug,
        isActive: true,
        isFeatured: uni.isFeatured ?? false,
      },
      update: {
        name: uni.name,
        shortName: uni.shortName,
        cityId: city?.id ?? null,
        isActive: true,
        isFeatured: uni.isFeatured ?? false,
      },
    });
    uniBySlug.set(slug, row);
  }

  for (const area of AREAS) {
    const city = cityBySlug.get(slugify(area.city));
    if (!city) continue;
    const slug = slugify(area.name);
    const areaRow = await prisma.area.upsert({
      where: { cityId_slug: { cityId: city.id, slug } },
      create: {
        cityId: city.id,
        name: area.name,
        slug,
        isActive: true,
      },
      update: { name: area.name, isActive: true },
    });

    for (const shortName of area.universities) {
      const uni = uniBySlug.get(slugify(shortName));
      if (!uni) continue;
      await prisma.areaUniversity.upsert({
        where: { areaId_universityId: { areaId: areaRow.id, universityId: uni.id } },
        create: { areaId: areaRow.id, universityId: uni.id },
        update: {},
      });
    }
  }

  console.log(`  ✔ ${CITIES.length} cities, ${UNIVERSITIES.length} universities, ${AREAS.length} areas`);
}

module.exports = { seedReference };
