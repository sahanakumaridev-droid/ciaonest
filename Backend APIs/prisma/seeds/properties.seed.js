'use strict';

const { slugify } = require('../../src/core/utils/slug');

/**
 * Demo listings for landlord@ciaonest.com (skipped if slug exists).
 * @param {import('@prisma/client').PrismaClient} prisma
 */
async function seedProperties(prisma) {
  const landlord = await prisma.user.findUnique({
    where: { email: 'landlord@ciaonest.com' },
  });
  if (!landlord) {
    console.log('  ↷ Skipping properties seed — landlord user not found');
    return;
  }

  const nust = await prisma.university.findUnique({ where: { slug: 'nust' } });

  const demos = [
    {
      title: 'Premium Suite near NUST',
      description:
        'Spacious furnished rooms with WiFi, AC, and mess facility. 5 minutes from NUST main gate.',
      propertyType: 'APARTMENT',
      genderType: 'MALE',
      city: 'Islamabad',
      area: 'G-11',
      address: 'House 12, Street 4, G-11/2, Islamabad',
      latitude: 33.6998,
      longitude: 72.9862,
      monthlyRent: 35000,
      securityDeposit: 35000,
      totalRooms: 3,
      availableRooms: 2,
      amenities: ['WIFI', 'AC', 'MESS', 'PARKING'],
      status: 'ACTIVE',
      isFeatured: true,
    },
    {
      title: 'Girls Hostel H-13',
      description: 'Secure girls hostel with study area, laundry, and generator backup.',
      propertyType: 'HOSTEL',
      genderType: 'FEMALE',
      city: 'Islamabad',
      area: 'H-13',
      address: 'Plot 45, Street 9, H-13, Islamabad',
      latitude: 33.6441,
      longitude: 73.0431,
      monthlyRent: 22000,
      totalRooms: 8,
      availableRooms: 3,
      amenities: ['WIFI', 'LAUNDRY', 'SECURITY', 'GENERATOR', 'STUDY_AREA'],
      status: 'PENDING',
      isFeatured: false,
    },
  ];

  for (const demo of demos) {
    const slug = slugify(demo.title);
    const exists = await prisma.property.findUnique({ where: { slug } });
    if (exists) {
      console.log(`  ↷ Property exists: ${slug}`);
      continue;
    }

    const property = await prisma.property.create({
      data: {
        landlordId: landlord.id,
        universityId: nust?.id ?? null,
        title: demo.title,
        slug,
        description: demo.description,
        propertyType: demo.propertyType,
        genderType: demo.genderType,
        city: demo.city,
        area: demo.area,
        address: demo.address ?? null,
        latitude: demo.latitude ?? null,
        longitude: demo.longitude ?? null,
        monthlyRent: demo.monthlyRent,
        securityDeposit: demo.securityDeposit ?? null,
        totalRooms: demo.totalRooms,
        availableRooms: demo.availableRooms,
        status: demo.status,
        isFeatured: demo.isFeatured,
        submittedAt: demo.status === 'PENDING' ? new Date() : null,
        approvedAt: demo.status === 'ACTIVE' ? new Date() : null,
        nearestUniversity: nust?.name ?? null,
      },
    });

    if (demo.amenities?.length) {
      await prisma.propertyAmenity.createMany({
        data: demo.amenities.map((amenity) => ({ propertyId: property.id, amenity })),
      });
    }

    if (nust?.id) {
      await prisma.propertyUniversity.create({
        data: { propertyId: property.id, universityId: nust.id },
      });
    }

    console.log(`  ✔ Property: ${demo.title} (${demo.status})`);
  }
}

module.exports = { seedProperties };
