'use strict';

/**
 * Attach only verified hostel photos/docs to live Property rows.
 * Does not copy ads, cars, honey, or scooter ads.
 * Four Season photos: use attach-four-season-photos.js (unique per listing).
 * YMCA photos stay on the first listing only — never shared across room cards.
 */

const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const { slugify } = require('../../src/core/utils/slug');
const { DEMO_PASSWORD } = require('./users.seed');

const PUBLIC_BASE = (process.env.PUBLIC_BASE_URL ?? 'http://localhost:5000').replace(/\/$/, '');
const PROP_DIR = path.join(__dirname, '../../uploads/properties');
const HOSTEL_DIR = path.join(__dirname, '../../uploads/whatsapp-hostels');

const YMCA_IMAGES = [
  'IMG-20260720-WA0004.jpg',
  'IMG-20260720-WA0005.jpg',
  'IMG-20260720-WA0006.jpg',
  'IMG-20260720-WA0007.jpg',
  'IMG-20260720-WA0008.jpg',
  'IMG-20260720-WA0009.jpg',
];
const YMCA_VIDEO = 'VID-20260720-WA0003.mp4';
const YMCA_DOC = 'Flyer.pdf';
const RAZA_FILES = [
  { name: 'IMG-20260911-WA0000.jpg', type: 'IMAGE' },
  { name: 'IMG-20260911-WA0001.jpg', type: 'IMAGE' },
  { name: 'IMG-20260911-WA0002.jpg', type: 'IMAGE' },
  { name: 'IMG-20260911-WA0029.jpg', type: 'IMAGE' },
  { name: 'IMG-20260911-WA0030.jpg', type: 'IMAGE' },
  { name: 'IMG-20260911-WA0031.jpg', type: 'IMAGE' },
  { name: 'IMG-20260911-WA0032.jpg', type: 'IMAGE' },
];

function publicUrl(filename) {
  return `${PUBLIC_BASE}/uploads/properties/${filename}`;
}

function copyIntoProperties(srcName, destName, hostelSlug) {
  const src = path.join(HOSTEL_DIR, hostelSlug, srcName);
  if (!fs.existsSync(src)) throw new Error(`Missing ${src}`);
  fs.mkdirSync(PROP_DIR, { recursive: true });
  const dest = path.join(PROP_DIR, destName);
  if (!fs.existsSync(dest)) {
    try {
      fs.linkSync(src, dest);
    } catch {
      fs.copyFileSync(src, dest);
    }
  }
  return destName;
}

async function replaceMedia(prisma, propertyIds, items) {
  await prisma.propertyMedia.deleteMany({ where: { propertyId: { in: propertyIds } } });
  for (const propertyId of propertyIds) {
    await prisma.propertyMedia.createMany({
      data: items.map((item, i) => ({
        propertyId,
        type: item.type,
        url: publicUrl(item.file),
        sortOrder: i,
      })),
    });
  }
}

async function main() {
  const prisma = new PrismaClient();
  try {
    const ymcaProps = await prisma.property.findMany({
      where: { title: { startsWith: 'YMCA Mall Road Girls Hostel' } },
      select: { id: true },
    });
    const fourProps = await prisma.property.findMany({
      where: { title: { startsWith: 'Four Season Girls Hostel' } },
      select: { id: true },
    });

    const ymcaItems = [
      ...YMCA_IMAGES.map((name, i) => ({
        type: 'IMAGE',
        file: copyIntoProperties(name, `ymca-${name}`, 'ymca-mall-road-girls-hostel'),
      })),
      {
        type: 'VIDEO',
        file: copyIntoProperties(YMCA_VIDEO, `ymca-${YMCA_VIDEO}`, 'ymca-mall-road-girls-hostel'),
      },
      {
        type: 'DOCUMENT',
        file: copyIntoProperties(YMCA_DOC, 'ymca-flyer.pdf', 'ymca-mall-road-girls-hostel'),
      },
    ];

    if (ymcaProps.length) {
      await prisma.property.updateMany({
        where: { id: { in: ymcaProps.map((p) => p.id) } },
        data: { area: 'Mall Road', address: 'YMCA, Sharah-e-Quaid-e-Azam, Mall Road, Lahore' },
      });
      // Keep gallery on the first YMCA listing only so room cards do not share photos.
      const [primaryYmca, ...otherYmca] = ymcaProps;
      await replaceMedia(prisma, [primaryYmca.id], ymcaItems);
      if (otherYmca.length) {
        await prisma.propertyMedia.deleteMany({
          where: { propertyId: { in: otherYmca.map((p) => p.id) }, type: { in: ['IMAGE', 'VIDEO', 'DOCUMENT'] } },
        });
      }
      console.log(`  YMCA: photos on listing ${primaryYmca.id} only (${otherYmca.length} others cleared of shared gallery)`);
    }

    if (fourProps.length) {
      await prisma.property.updateMany({
        where: { id: { in: fourProps.map((p) => p.id) } },
        data: { area: 'Lahore', address: 'Four Season Girls Hostel (address not on rent list)' },
      });
      console.log(`  Four Season: ${fourProps.length} listings — run attach-four-season-photos.js for unique room photos`);
    }

    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, parseInt(process.env.BCRYPT_ROUNDS ?? '12', 10));
    let razaUser = await prisma.user.findUnique({ where: { email: 'raza.hostel@ciaonest.local' } });
    if (!razaUser) {
      razaUser = await prisma.user.create({
        data: {
          email: 'raza.hostel@ciaonest.local',
          passwordHash,
          role: 'LANDLORD',
          status: 'ACTIVE',
          emailVerified: true,
          displayName: 'Raza Boys Hostel',
          landlordProfile: {
            create: {
              fullName: 'Syed Haider Raza Zaidi',
              phone: '03004407584',
              businessName: 'Raza Boys Hostel',
              city: 'Lahore',
              address: '392, 3/B-2, Township, Lahore',
              verificationStatus: 'APPROVED',
              cnicStatus: 'APPROVED',
              verifiedAt: new Date(),
            },
          },
        },
      });
    }

    const razaTitle = 'Raza Boys Hostel — Township Lahore';
    const razaSlug = slugify(razaTitle);
    let raza = await prisma.property.findUnique({ where: { slug: razaSlug } });
    if (!raza) {
      raza = await prisma.property.create({
        data: {
          landlordId: razaUser.id,
          title: razaTitle,
          slug: razaSlug,
          description:
            'Raza Boys Hostel / Raza Residential Home. Seat rent PKR 7,000–14,000. WiFi, mess, attach bath, 24/7 security. 392, 3/B-2, Township, Lahore. 0300-4407584 / 0312-4274622. Source: WhatsApp flyer 11 Sep 2026.',
          propertyType: 'HOSTEL',
          genderType: 'MALE',
          city: 'Lahore',
          area: 'Township',
          address: '392, 3/B-2, Township, Lahore',
          monthlyRent: 7000,
          securityDeposit: 7000,
          totalRooms: 1,
          availableRooms: 1,
          occupancyStatus: 'AVAILABLE',
          status: 'ACTIVE',
          isFeatured: true,
          submittedAt: new Date(),
          approvedAt: new Date(),
        },
      });
      await prisma.propertyAmenity.createMany({
        data: ['WIFI', 'MESS', 'SECURITY'].map((amenity) => ({ propertyId: raza.id, amenity })),
      });
    }

    const razaItems = RAZA_FILES.map((f) => ({
      type: f.type,
      file: copyIntoProperties(f.name, `raza-${f.name}`, 'raza-boys-hostel'),
    }));
    await replaceMedia(prisma, [raza.id], razaItems);
    console.log('  Raza Boys: 1 listing ← 3 flyers + 4 room photos');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
