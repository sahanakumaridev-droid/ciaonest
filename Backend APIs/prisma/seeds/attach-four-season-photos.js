'use strict';

/**
 * Attach verified Four Season hostel photos (12 Sep 2026 WhatsApp batch).
 * Each listing gets unique IMAGE urls — never shared across room cards.
 * Skips car/scooter ads from the same day.
 */

const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

const PUBLIC_BASE = (process.env.PUBLIC_BASE_URL ?? 'http://localhost:5000').replace(/\/$/, '');
const PROP_DIR = path.join(__dirname, '../../uploads/properties');
const HOSTEL_DIR = path.join(__dirname, '../../uploads/whatsapp-hostels/four-season-girls-hostel');
const SOURCE = '/Users/sahanakumari/Downloads/whatapp ciaonest data';

/** Unique cover (+ optional extras only for that same listing). */
const LISTING_PHOTOS = [
  {
    title: 'Four Season Girls Hostel — 2 seater (attach washroom)',
    images: [
      'IMG-20260912-WA0018.jpg', // 2-bed room
      'IMG-20260912-WA0019.jpg', // Branch 1 gate
      'IMG-20260912-WA0022.jpg', // fridge amenity
    ],
  },
  {
    title: 'Four Season Girls Hostel — 3 seater (attach washroom)',
    images: ['IMG-20260912-WA0020.jpg'],
  },
  {
    title: 'Four Season Girls Hostel — 4 seater (attach washroom)',
    images: ['IMG-20260912-WA0017.jpg'],
  },
  {
    title: 'Four Season Girls Hostel — 5 seater (attach washroom)',
    images: ['IMG-20260912-WA0025.jpg'],
  },
  {
    title: 'Four Season Girls Hostel — 6 seater (attach washroom)',
    images: ['IMG-20260912-WA0027.jpg'],
  },
  {
    title: 'Four Season Girls Hostel — 1 seater (common washroom)',
    images: [
      'IMG-20260912-WA0032.jpg', // washroom
      'IMG-20260912-WA0030.jpg', // water dispenser
    ],
  },
  {
    title: 'Four Season Girls Hostel — 3 seater (common washroom)',
    images: ['IMG-20260912-WA0023.jpg'],
  },
  {
    title: 'Four Season Girls Hostel — 4 seater (common washroom)',
    images: [
      'IMG-20260912-WA0033.jpg',
      'IMG-20260912-WA0028.jpg', // wardrobe
    ],
  },
  {
    title: 'Four Season Girls Hostel — 5 seater (common washroom)',
    images: ['IMG-20260912-WA0031.jpg'],
  },
  {
    title: 'Four Season Girls Hostel — 6 seater (common washroom)',
    images: [
      'IMG-20260912-WA0029.jpg',
      'IMG-20260912-WA0021.jpg', // Branch 2 gate
    ],
  },
];

const ALL_IMAGES = [
  ...new Set(LISTING_PHOTOS.flatMap((x) => x.images)),
];

function preferPath(existing, next) {
  if (!existing) return next;
  return String(next).includes('/Media/') ? next : existing;
}

function findSource(fileName) {
  let found = null;
  const walk = (dir) => {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const ent of entries) {
      if (ent.name.startsWith('.')) continue;
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (ent.name === fileName) found = preferPath(found, full);
    }
  };
  walk(SOURCE);
  return found;
}

function placeFile(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (fs.existsSync(dest)) return;
  try {
    fs.linkSync(src, dest);
  } catch {
    fs.copyFileSync(src, dest);
  }
}

function parseWa(fileName) {
  const m = fileName.match(/^IMG-(\d{8})-WA(\d+)/i);
  return m ? { capturedDate: m[1], waSeq: parseInt(m[2], 10) } : { capturedDate: '20260912', waSeq: 0 };
}

function publicUrl(filename) {
  return `${PUBLIC_BASE}/uploads/properties/${filename}`;
}

async function main() {
  const prisma = new PrismaClient();
  try {
    // Ensure files exist in hostel + properties uploads
    for (const name of ALL_IMAGES) {
      const src = findSource(name);
      if (!src) throw new Error(`Missing in WhatsApp dump: ${name}`);
      placeFile(src, path.join(HOSTEL_DIR, name));
      placeFile(src, path.join(PROP_DIR, `four-season-${name}`));
    }

    const hostel = await prisma.whatsappHostel.findUnique({
      where: { slug: 'four-season-girls-hostel' },
    });
    if (hostel) {
      for (const name of ALL_IMAGES) {
        const dest = path.join(HOSTEL_DIR, name);
        const meta = parseWa(name);
        await prisma.whatsappHostelMedia.upsert({
          where: { hostelId_fileName: { hostelId: hostel.id, fileName: name } },
          create: {
            hostelId: hostel.id,
            capturedDate: meta.capturedDate,
            waSeq: meta.waSeq,
            fileName: name,
            kind: 'IMAGE',
            mediaPath: `/uploads/whatsapp-hostels/four-season-girls-hostel/${name}`,
            sourcePath: findSource(name),
            byteSize: fs.statSync(dest).size,
          },
          update: {
            kind: 'IMAGE',
            mediaPath: `/uploads/whatsapp-hostels/four-season-girls-hostel/${name}`,
            sourcePath: findSource(name),
            byteSize: fs.statSync(dest).size,
          },
        });
      }
      console.log(`  whatsapp_hostel_media: ${ALL_IMAGES.length} Four Season images`);
    }

    const usedUrls = new Set();
    for (const spec of LISTING_PHOTOS) {
      const property = await prisma.property.findFirst({
        where: { title: spec.title },
        select: { id: true, title: true },
      });
      if (!property) {
        console.log(`  ↷ Missing listing: ${spec.title}`);
        continue;
      }

      // Remove only IMAGE rows for this property (keep DOCUMENT / AUDIO / VIDEO)
      await prisma.propertyMedia.deleteMany({
        where: { propertyId: property.id, type: 'IMAGE' },
      });

      const rows = [];
      for (let i = 0; i < spec.images.length; i++) {
        const name = spec.images[i];
        const file = `four-season-${name}`;
        const url = publicUrl(file);
        if (usedUrls.has(url)) {
          throw new Error(`Duplicate URL assignment blocked: ${url}`);
        }
        usedUrls.add(url);
        rows.push({
          propertyId: property.id,
          type: 'IMAGE',
          url,
          sortOrder: i,
        });
      }
      await prisma.propertyMedia.createMany({ data: rows });
      console.log(`  ✔ ${property.title}: ${rows.length} unique photo(s)`);
    }

    // Ensure rent PDF remains on first listing only (if missing)
    const first = await prisma.property.findFirst({
      where: { title: LISTING_PHOTOS[0].title },
      select: { id: true },
    });
    if (first) {
      const docPath = path.join(PROP_DIR, 'four-season-rent-list.pdf');
      const hostelDoc = path.join(
        __dirname,
        '../../uploads/whatsapp-hostels/four-season-girls-hostel',
        'Four Season Girls Hostel  Rent List.pdf',
      );
      if (!fs.existsSync(docPath) && fs.existsSync(hostelDoc)) {
        placeFile(hostelDoc, docPath);
      }
      if (fs.existsSync(docPath)) {
        const existingDoc = await prisma.propertyMedia.findFirst({
          where: { propertyId: first.id, type: 'DOCUMENT' },
        });
        if (!existingDoc) {
          await prisma.propertyMedia.create({
            data: {
              propertyId: first.id,
              type: 'DOCUMENT',
              url: publicUrl('four-season-rent-list.pdf'),
              sortOrder: 50,
            },
          });
        }
      }
    }

    // Verify no shared IMAGE urls across hostel listings
    const shared = await prisma.$queryRawUnsafe(`
      SELECT url, COUNT(DISTINCT propertyId) AS n
      FROM property_media
      WHERE type = 'IMAGE'
        AND propertyId IN (
          SELECT id FROM properties
          WHERE title LIKE 'Four Season%' OR title LIKE 'YMCA%' OR title LIKE 'Raza%'
        )
      GROUP BY url
      HAVING n > 1
    `);
    console.log(`  Shared IMAGE urls: ${shared.length}`);
    if (shared.length) {
      console.log(shared);
      process.exitCode = 1;
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
