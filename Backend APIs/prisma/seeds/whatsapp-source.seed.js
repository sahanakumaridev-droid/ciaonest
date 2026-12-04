'use strict';

const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { slugify } = require('../../src/core/utils/slug');
const { DEMO_PASSWORD } = require('./users.seed');

const STUDENTS_JSON = path.join(__dirname, 'data', 'whatsapp-students.json');
const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS ?? '12', 10);
const PUBLIC_BASE = (process.env.PUBLIC_BASE_URL ?? 'http://localhost:5000').replace(/\/$/, '');

const FOUR_SEASON_ROOMS = [
  { title: 'Four Season Girls Hostel — 2 seater (attach washroom)', rent: 37000, rooms: 2, bath: 'Attach washroom' },
  { title: 'Four Season Girls Hostel — 3 seater (attach washroom)', rent: 35000, rooms: 3, bath: 'Attach washroom' },
  { title: 'Four Season Girls Hostel — 4 seater (attach washroom)', rent: 32500, rooms: 4, bath: 'Attach washroom' },
  { title: 'Four Season Girls Hostel — 5 seater (attach washroom)', rent: 31000, rooms: 5, bath: 'Attach washroom' },
  { title: 'Four Season Girls Hostel — 6 seater (attach washroom)', rent: 28000, rooms: 6, bath: 'Attach washroom' },
  { title: 'Four Season Girls Hostel — 1 seater (common washroom)', rent: 37000, rooms: 1, bath: 'Common washroom' },
  { title: 'Four Season Girls Hostel — 3 seater (common washroom)', rent: 30000, rooms: 3, bath: 'Common washroom' },
  { title: 'Four Season Girls Hostel — 4 seater (common washroom)', rent: 28500, rooms: 4, bath: 'Common washroom' },
  { title: 'Four Season Girls Hostel — 5 seater (common washroom)', rent: 26500, rooms: 5, bath: 'Common washroom' },
  { title: 'Four Season Girls Hostel — 6 seater (common washroom)', rent: 25500, rooms: 6, bath: 'Common washroom' },
];

const YMCA_ROOMS = [
  { title: 'YMCA Mall Road Girls Hostel — 2 bed en suite AC', rent: 29000, rooms: 2, bath: 'En suite + AC' },
  { title: 'YMCA Mall Road Girls Hostel — 3 bed en suite AC', rent: 26000, rooms: 3, bath: 'En suite + AC' },
  { title: 'YMCA Mall Road Girls Hostel — 4 bed en suite AC', rent: 23750, rooms: 4, bath: 'En suite + AC' },
  { title: 'YMCA Mall Road Girls Hostel — 12 bed en suite', rent: 15000, rooms: 12, bath: 'En suite, no AC' },
  { title: 'YMCA Mall Road Girls Hostel — 2 bed shared bath', rent: 25000, rooms: 2, bath: 'Shared bath' },
  { title: 'YMCA Mall Road Girls Hostel — 3 bed shared bath', rent: 23000, rooms: 3, bath: 'Shared bath' },
  { title: 'YMCA Mall Road Girls Hostel — 4 bed shared bath', rent: 21000, rooms: 4, bath: 'Shared bath' },
  { title: 'YMCA Mall Road Girls Hostel — 5 bed shared bath', rent: 19000, rooms: 5, bath: 'Shared bath' },
  { title: 'YMCA Mall Road Girls Hostel — 6 bed shared bath', rent: 17000, rooms: 6, bath: 'Shared bath' },
];

function mediaUrl(filename) {
  return `${PUBLIC_BASE}/uploads/properties/${filename}`;
}

async function ensureLandlord(prisma, passwordHash, spec) {
  let user = await prisma.user.findUnique({ where: { email: spec.email } });
  if (!user) {
    user = await prisma.user.create({
      data: {
        email: spec.email,
        passwordHash,
        role: 'LANDLORD',
        status: 'ACTIVE',
        emailVerified: true,
        displayName: spec.fullName,
        landlordProfile: {
          create: {
            fullName: spec.fullName,
            phone: spec.phone,
            businessName: spec.businessName,
            city: spec.city,
            address: spec.address,
            verificationStatus: 'APPROVED',
            cnicStatus: 'APPROVED',
            verifiedAt: new Date(),
          },
        },
      },
    });
    console.log(`  ✔ Landlord: ${spec.email}`);
  } else {
    console.log(`  ↷ Landlord exists: ${spec.email}`);
  }
  return user;
}

async function seedListing(prisma, { landlordId, universityId, nearestUniversity, spec, city, area, address, description, images, document, amenities }) {
  const slug = slugify(spec.title);
  const exists = await prisma.property.findUnique({ where: { slug } });
  if (exists) {
    console.log(`  ↷ Listing exists: ${slug}`);
    return exists;
  }

  const property = await prisma.property.create({
    data: {
      landlordId,
      universityId: universityId ?? null,
      title: spec.title,
      slug,
      description,
      propertyType: 'HOSTEL',
      genderType: 'FEMALE',
      city,
      area,
      address,
      nearestUniversity: nearestUniversity ?? null,
      monthlyRent: spec.rent,
      securityDeposit: spec.rent,
      totalRooms: spec.rooms,
      availableRooms: Math.max(1, Math.floor(spec.rooms / 2)),
      occupancyStatus: 'AVAILABLE',
      status: 'ACTIVE',
      isFeatured: true,
      submittedAt: new Date(),
      approvedAt: new Date(),
      customAmenities: [spec.bath, 'Imported from WhatsApp Business records'],
    },
  });

  if (amenities?.length) {
    await prisma.propertyAmenity.createMany({
      data: amenities.map((amenity) => ({ propertyId: property.id, amenity })),
    });
  }

  if (universityId) {
    await prisma.propertyUniversity.create({
      data: { propertyId: property.id, universityId },
    });
  }

  const media = [];
  (images || []).forEach((filename, i) => {
    media.push({ propertyId: property.id, type: 'IMAGE', url: mediaUrl(filename), sortOrder: i });
  });
  if (document) {
    media.push({
      propertyId: property.id,
      type: 'DOCUMENT',
      url: mediaUrl(document),
      sortOrder: 50,
    });
  }
  if (media.length) {
    await prisma.propertyMedia.createMany({ data: media });
  }

  console.log(`  ✔ Listing: ${spec.title}`);
  return property;
}

/**
 * Imports WhatsApp Business housing records + student roster into local DB only.
 * @param {import('@prisma/client').PrismaClient} prisma
 */
async function seedWhatsappSource(prisma) {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, BCRYPT_ROUNDS);

  const gujranwala = await prisma.city.upsert({
    where: { slug: 'gujranwala' },
    create: { name: 'Gujranwala', slug: 'gujranwala', phase: 1, isActive: true, sortOrder: 8 },
    update: { isActive: true },
  });

  const iisat = await prisma.university.upsert({
    where: { slug: 'iisat' },
    create: {
      name: 'IISAT',
      shortName: 'IISAT',
      slug: 'iisat',
      cityId: gujranwala.id,
      isActive: true,
      isFeatured: false,
    },
    update: { cityId: gujranwala.id, isActive: true },
  });

  const pu = await prisma.university.findUnique({ where: { slug: 'pu' } });
  const ncaAreaUni = pu;

  const fourSeason = await ensureLandlord(prisma, passwordHash, {
    email: 'fourseason.hostel@ciaonest.local',
    fullName: 'Four Season Girls Hostel Management',
    phone: '03170000369',
    businessName: 'The Four Season Girls Hostel',
    city: 'Lahore',
    address: 'Recorded from WhatsApp rent list (rates from 1 Sep 2026)',
  });

  const ymca = await ensureLandlord(prisma, passwordHash, {
    email: 'ymca.hostel@ciaonest.local',
    fullName: 'YMCA Mall Road Girls Hostel',
    phone: '03257908028',
    businessName: 'YMCA Girls Hostel, Mall Road',
    city: 'Lahore',
    address: 'YMCA, Sharah-e-Quaid-e-Azam, Mall Road, Lahore',
  });

  const fourImages = [
    'whatsapp-hostel-1.jpeg',
    'whatsapp-hostel-2.jpg',
    'whatsapp-hostel-3.jpeg',
    'whatsapp-hostel-4.jpg',
    'whatsapp-hostel-5.jpeg',
  ];
  const ymcaImages = [
    'whatsapp-hostel-6.jpg',
    'whatsapp-hostel-7.jpg',
    'whatsapp-hostel-8.jpg',
    'whatsapp-hostel-9.jpg',
    'whatsapp-hostel-10.jpg',
  ];

  const fourDescBase =
    'The Four Season Girls Hostel. Revised rates from 1 September 2026. Admission fee PKR 4,000. Security equals one month rent. Contact management: 03170000369. Source: WhatsApp Business document “Four Season Girls Hostel Rent List.pdf”.';

  for (const spec of FOUR_SEASON_ROOMS) {
    await seedListing(prisma, {
      landlordId: fourSeason.id,
      universityId: ncaAreaUni?.id ?? null,
      nearestUniversity: ncaAreaUni?.name ?? 'University of the Punjab',
      spec,
      city: 'Lahore',
      area: spec.bath,
      address: 'Four Season Girls Hostel (WhatsApp record)',
      description: `${fourDescBase} Room: ${spec.bath}.`,
      images: fourImages,
      document: 'whatsapp-four-season-rent-list.pdf',
      amenities: ['WIFI', 'SECURITY', 'MESS', 'LAUNDRY'],
    });
  }

  const ymcaDesc =
    'YMCA Mall Road Girls Hostel, Lahore. Walking distance from NCA, PU, GC, and KE. Basic electricity included. Mess dinner PKR 7,000/month, breakfast PKR 5,000/month, laundry PKR 500/load. Contact +92 325 7908028 / contact@ymcahostellhr.com. Source: WhatsApp Business “Flyer.pdf”.';

  for (const spec of YMCA_ROOMS) {
    await seedListing(prisma, {
      landlordId: ymca.id,
      universityId: pu?.id ?? null,
      nearestUniversity: 'University of the Punjab / NCA / GC',
      spec,
      city: 'Lahore',
      area: 'Mall Road',
      address: 'YMCA, Sharah-e-Quaid-e-Azam, Mall Road, Lahore',
      description: `${ymcaDesc} Configuration: ${spec.bath}.`,
      images: ymcaImages,
      document: 'whatsapp-ymca-flyer.pdf',
      amenities: spec.bath.includes('AC')
        ? ['WIFI', 'SECURITY', 'MESS', 'LAUNDRY', 'AC', 'STUDY_AREA']
        : ['WIFI', 'SECURITY', 'MESS', 'LAUNDRY', 'STUDY_AREA'],
    });
  }

  if (!fs.existsSync(STUDENTS_JSON)) {
    console.log('  ↷ Student JSON missing — skip WhatsApp students');
    return;
  }

  const payload = JSON.parse(fs.readFileSync(STUDENTS_JSON, 'utf8'));
  let created = 0;
  let skipped = 0;

  for (const row of payload.students || []) {
    const email = `wa.${row.studentId}@ciaonest.local`;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      skipped += 1;
      continue;
    }

    const referralCode = `WA${row.studentId}`.slice(0, 32);
    await prisma.user.create({
      data: {
        email,
        passwordHash,
        role: 'STUDENT',
        status: 'ACTIVE',
        emailVerified: true,
        displayName: row.fullName,
        studentProfile: {
          create: {
            fullName: row.fullName,
            universityId: iisat.id,
            program: row.program,
            yearOfStudy: row.faculty,
            city: row.city || 'Gujranwala',
            genderPreference: row.gender === 'FEMALE' || row.gender === 'MALE' ? row.gender : null,
            preferredAreas: row.address ? [row.address] : [],
            budgetMin: 15000,
            budgetMax: 37000,
            referralCode,
          },
        },
      },
    });
    created += 1;
  }

  console.log(`  ✔ WhatsApp students created: ${created}, skipped: ${skipped}`);
  console.log('  Local logins (password 123456):');
  console.log('    fourseason.hostel@ciaonest.local — LANDLORD (Four Season listings)');
  console.log('    ymca.hostel@ciaonest.local — LANDLORD (YMCA listings)');
  console.log('    wa.<studentId>@ciaonest.local — STUDENT (IISAT roster)');
}

module.exports = { seedWhatsappSource };
