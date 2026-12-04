'use strict';

/**
 * Attach ALL verified landlord hostel/hotel photos + videos from WhatsApp dump.
 * Skips ads (cars, scooters, honey). Never shares the same media URL across listings.
 */

const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const { slugify } = require('../../src/core/utils/slug');

const SOURCE = '/Users/sahanakumari/Downloads/whatapp ciaonest data';
const PROP_DIR = path.join(__dirname, '../../uploads/properties');
const HOSTEL_DIR = path.join(__dirname, '../../uploads/whatsapp-hostels');
const PUBLIC_BASE = (process.env.PUBLIC_BASE_URL ?? 'http://localhost:5000').replace(/\/$/, '');

const YMCA_VIDEO = 'VID-20260720-WA0003.mp4';
const RAZA_VIDEOS = [
  'VID-20260911-WA0012.mp4',
  'VID-20260911-WA0018.mp4',
  'VID-20260911-WA0043.mp4',
];
/** Jul 23 room-tour videos (not mapped to a flyer; recovered landlord media). */
const JUL23_VIDEOS = [
  'VID-20260723-WA0000.mp4',
  'VID-20260723-WA0001.mp4',
  'VID-20260723-WA0002.mp4',
  'VID-20260723-WA0003.mp4',
  'VID-20260723-WA0004.mp4',
  'VID-20260723-WA0005.mp4',
  'VID-20260723-WA0006.mp4',
  'VID-20260723-WA0007.mp4',
  'VID-20260723-WA0008.mp4',
  'VID-20260723-WA0009.mp4',
  'VID-20260723-WA0010.mp4',
];
/** Best room-looking Jul 23 video frames to use as listing cover photos. */
const JUL23_STILL_SOURCES = [
  'VID-20260723-WA0002.mp4',
  'VID-20260723-WA0003.mp4',
  'VID-20260723-WA0004.mp4',
  'VID-20260723-WA0007.mp4',
  'VID-20260723-WA0000.mp4',
];

function extractStill(videoPath, jpgPath) {
  const { spawnSync } = require('child_process');
  if (fs.existsSync(jpgPath)) return jpgPath;
  const ffmpeg =
    ['/opt/homebrew/bin/ffmpeg', '/usr/local/bin/ffmpeg', 'ffmpeg'].find((bin) => {
      if (bin === 'ffmpeg') return true;
      return fs.existsSync(bin);
    }) || 'ffmpeg';
  const r = spawnSync(
    ffmpeg,
    ['-y', '-ss', '1', '-i', videoPath, '-frames:v', '1', '-q:v', '2', jpgPath],
    { stdio: 'ignore' },
  );
  if (r.status !== 0 || !fs.existsSync(jpgPath)) {
    throw new Error(`ffmpeg still failed for ${path.basename(videoPath)}`);
  }
  return jpgPath;
}

/** Jul 27 furnished hostel/hotel rooms — photos + videos. */
const JUL27_VIDEOS = [
  'VID-20260727-WA0014.mp4',
  'VID-20260727-WA0017.mp4',
  'VID-20260727-WA0026.mp4',
  'VID-20260727-WA0027.mp4',
  'VID-20260727-WA0028.mp4',
  'VID-20260727-WA0029.mp4',
  'VID-20260727-WA0030.mp4',
  'VID-20260727-WA0032.mp4',
  'VID-20260727-WA0033.mp4',
];

function preferPath(existing, next) {
  if (!existing) return next;
  return String(next).includes('/Media/') ? next : existing;
}

function indexSources() {
  const byName = new Map();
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
      else byName.set(ent.name, preferPath(byName.get(ent.name), full));
    }
  };
  walk(SOURCE);
  return byName;
}

function placeFile(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (fs.existsSync(dest)) return dest;
  try {
    fs.linkSync(src, dest);
  } catch {
    fs.copyFileSync(src, dest);
  }
  return dest;
}

function publicUrl(filename) {
  return `${PUBLIC_BASE}/uploads/properties/${filename}`;
}

function kindFromName(name) {
  const e = path.extname(name).toLowerCase();
  if (e === '.mp4' || e === '.mov' || e === '.webm') return 'VIDEO';
  return 'IMAGE';
}

function listJul27Images(index) {
  return [...index.keys()]
    .filter((n) => /^IMG-20260727-WA\d+\.jpe?g$/i.test(n))
    .sort((a, b) => {
      const na = parseInt(a.match(/WA(\d+)/i)[1], 10);
      const nb = parseInt(b.match(/WA(\d+)/i)[1], 10);
      return na - nb;
    });
}

async function ensureMediaRows(prisma, propertyId, items, { replaceTypes } = {}) {
  if (replaceTypes?.length) {
    await prisma.propertyMedia.deleteMany({
      where: { propertyId, type: { in: replaceTypes } },
    });
  }
  const existing = await prisma.propertyMedia.findMany({
    where: { propertyId },
    select: { url: true },
  });
  const have = new Set(existing.map((e) => e.url));
  const maxSort = await prisma.propertyMedia.aggregate({
    where: { propertyId },
    _max: { sortOrder: true },
  });
  let sort = (maxSort._max.sortOrder ?? -1) + 1;
  const rows = [];
  for (const item of items) {
    const url = publicUrl(item.file);
    if (have.has(url)) continue;
    have.add(url);
    rows.push({
      propertyId,
      type: item.type,
      url,
      sortOrder: sort++,
    });
  }
  if (rows.length) await prisma.propertyMedia.createMany({ data: rows });
  return rows.length;
}

async function upsertHostelMedia(prisma, slug, fileName, destRel, sourcePath) {
  const hostel = await prisma.whatsappHostel.findUnique({ where: { slug } });
  if (!hostel) return;
  const m = fileName.match(/-(\d{8})-WA(\d+)/i);
  const capturedDate = m ? m[1] : '20260101';
  const waSeq = m ? parseInt(m[2], 10) : 0;
  const abs = path.join(__dirname, '../..', destRel.replace(/^\//, ''));
  await prisma.whatsappHostelMedia.upsert({
    where: { hostelId_fileName: { hostelId: hostel.id, fileName } },
    create: {
      hostelId: hostel.id,
      capturedDate,
      waSeq,
      fileName,
      kind: kindFromName(fileName),
      mediaPath: destRel,
      sourcePath,
      byteSize: fs.existsSync(abs) ? fs.statSync(abs).size : null,
    },
    update: {
      kind: kindFromName(fileName),
      mediaPath: destRel,
      sourcePath,
      byteSize: fs.existsSync(abs) ? fs.statSync(abs).size : null,
    },
  });
}

async function ensureListing(prisma, landlordId, title, description, extra = {}) {
  const slug = slugify(title);
  let property = await prisma.property.findUnique({ where: { slug } });
  if (property) return property;
  property = await prisma.property.create({
    data: {
      landlordId,
      title,
      slug,
      description,
      propertyType: extra.propertyType || 'HOSTEL',
      genderType: extra.genderType || 'MIXED',
      city: extra.city || 'Lahore',
      area: extra.area || 'Lahore',
      address: extra.address || 'Lahore',
      monthlyRent: extra.monthlyRent || 15000,
      securityDeposit: extra.securityDeposit || 15000,
      totalRooms: extra.totalRooms || 1,
      availableRooms: 1,
      occupancyStatus: 'AVAILABLE',
      status: 'ACTIVE',
      isFeatured: true,
      submittedAt: new Date(),
      approvedAt: new Date(),
      customAmenities: extra.customAmenities || [],
    },
  });
  console.log(`  ✔ Created listing: ${title}`);
  return property;
}

async function main() {
  const prisma = new PrismaClient();
  const index = indexSources();
  const usedUrls = new Set();

  const track = (file) => {
    const url = publicUrl(file);
    if (usedUrls.has(url)) throw new Error(`Duplicate URL blocked: ${url}`);
    usedUrls.add(url);
    return file;
  };

  try {
    // --- YMCA video (primary listing only) ---
    const ymcaPrimary = await prisma.property.findFirst({
      where: { title: { startsWith: 'YMCA Mall Road Girls Hostel' } },
      orderBy: { id: 'asc' },
    });
    if (ymcaPrimary) {
      const src = index.get(YMCA_VIDEO);
      if (!src) throw new Error(`Missing ${YMCA_VIDEO}`);
      const hostelDest = path.join(HOSTEL_DIR, 'ymca-mall-road-girls-hostel', YMCA_VIDEO);
      const propFile = `ymca-${YMCA_VIDEO}`;
      placeFile(src, hostelDest);
      placeFile(src, path.join(PROP_DIR, propFile));
      track(propFile);
      await upsertHostelMedia(
        prisma,
        'ymca-mall-road-girls-hostel',
        YMCA_VIDEO,
        `/uploads/whatsapp-hostels/ymca-mall-road-girls-hostel/${YMCA_VIDEO}`,
        src,
      );
      const n = await ensureMediaRows(
        prisma,
        ymcaPrimary.id,
        [{ type: 'VIDEO', file: propFile }],
        { replaceTypes: ['VIDEO'] },
      );
      console.log(`  YMCA video on listing ${ymcaPrimary.id}: ${n} row(s)`);
    }

    // --- Raza videos ---
    const raza = await prisma.property.findFirst({
      where: { title: { startsWith: 'Raza Boys Hostel' } },
    });
    if (raza) {
      await prisma.propertyMedia.deleteMany({ where: { propertyId: raza.id, type: 'VIDEO' } });
      const items = [];
      for (const name of RAZA_VIDEOS) {
        const src = index.get(name);
        if (!src) throw new Error(`Missing ${name}`);
        placeFile(src, path.join(HOSTEL_DIR, 'raza-boys-hostel', name));
        const propFile = `raza-${name}`;
        placeFile(src, path.join(PROP_DIR, propFile));
        track(propFile);
        await upsertHostelMedia(
          prisma,
          'raza-boys-hostel',
          name,
          `/uploads/whatsapp-hostels/raza-boys-hostel/${name}`,
          src,
        );
        items.push({ type: 'VIDEO', file: propFile });
      }
      const n = await ensureMediaRows(prisma, raza.id, items);
      console.log(`  Raza videos: ${n} attached`);
    }

    // --- Four Season: no hostel video in dump (Sep 12 VID is scooter ad) ---
    console.log('  Four Season: 0 hostel videos in WhatsApp dump (Sep 12 video is scooter ad)');

    // --- Recovered Jul 23 room-tour listing ---
    const demoLandlord = await prisma.user.findUnique({ where: { email: 'landlord@ciaonest.com' } });
    if (demoLandlord) {
      const jul23 = await ensureListing(
        prisma,
        demoLandlord.id,
        'Hostel room tour — Lahore',
        'Student hostel room tour in Lahore showing rooms, stairs, and shared facilities. Contact the landlord through CiaoNest to confirm availability and rent.',
        { area: 'Lahore', monthlyRent: 12000 },
      );
      await prisma.propertyMedia.deleteMany({
        where: { propertyId: jul23.id, type: { in: ['IMAGE', 'VIDEO'] } },
      });
      const jul23Items = [];
      for (const name of JUL23_STILL_SOURCES) {
        const src = index.get(name);
        if (!src) {
          console.log(`  ↷ Missing still source ${name}`);
          continue;
        }
        const propVideo = `tour-23jul-${name}`;
        const videoPath = placeFile(src, path.join(PROP_DIR, propVideo));
        const stillFile = `tour-23jul-${name.replace(/\.mp4$/i, '')}-still.jpg`;
        const stillPath = path.join(PROP_DIR, stillFile);
        try {
          extractStill(videoPath, stillPath);
          track(stillFile);
          jul23Items.push({ type: 'IMAGE', file: stillFile });
        } catch (err) {
          console.log(`  ↷ Still failed ${name}: ${err.message}`);
        }
      }
      for (const name of JUL23_VIDEOS) {
        const src = index.get(name);
        if (!src) {
          console.log(`  ↷ Missing ${name}`);
          continue;
        }
        const propFile = `tour-23jul-${name}`;
        placeFile(src, path.join(PROP_DIR, propFile));
        track(propFile);
        jul23Items.push({ type: 'VIDEO', file: propFile });
      }
      const n23 = await ensureMediaRows(prisma, jul23.id, jul23Items);
      console.log(
        `  Jul 23 tour listing ${jul23.id}: ${n23} media (${jul23Items.filter((i) => i.type === 'IMAGE').length} stills, ${jul23Items.filter((i) => i.type === 'VIDEO').length} videos)`,
      );

      // --- Recovered Jul 27 furnished rooms ---
      const jul27 = await ensureListing(
        prisma,
        demoLandlord.id,
        'Furnished hostel rooms — Lahore',
        'Furnished hostel rooms in Lahore with photos of rooms, kitchens, and bathrooms. Contact the landlord through CiaoNest to confirm availability and rent.',
        { area: 'Lahore', monthlyRent: 25000, propertyType: 'HOSTEL' },
      );
      await prisma.propertyMedia.deleteMany({
        where: { propertyId: jul27.id, type: { in: ['IMAGE', 'VIDEO'] } },
      });
      const jul27Items = [];
      for (const name of listJul27Images(index)) {
        const src = index.get(name);
        if (!src) continue;
        const propFile = `furnished-27jul-${name}`;
        placeFile(src, path.join(PROP_DIR, propFile));
        track(propFile);
        jul27Items.push({ type: 'IMAGE', file: propFile });
      }
      for (const name of JUL27_VIDEOS) {
        const src = index.get(name);
        if (!src) {
          console.log(`  ↷ Missing ${name}`);
          continue;
        }
        const propFile = `furnished-27jul-${name}`;
        placeFile(src, path.join(PROP_DIR, propFile));
        track(propFile);
        jul27Items.push({ type: 'VIDEO', file: propFile });
      }
      const n27 = await ensureMediaRows(prisma, jul27.id, jul27Items);
      console.log(
        `  Jul 27 furnished listing ${jul27.id}: ${n27} media (${jul27Items.filter((i) => i.type === 'IMAGE').length} photos, ${jul27Items.filter((i) => i.type === 'VIDEO').length} videos)`,
      );
    } else {
      console.log('  ↷ landlord@ciaonest.com missing — skipped recovered Jul listings');
    }

    // Verify no shared IMAGE/VIDEO urls across hostel landlords + recovered
    const shared = await prisma.$queryRawUnsafe(`
      SELECT url, COUNT(DISTINCT propertyId) AS n
      FROM property_media
      WHERE type IN ('IMAGE','VIDEO')
        AND propertyId IN (
          SELECT id FROM properties
          WHERE title LIKE 'Four Season%'
             OR title LIKE 'YMCA%'
             OR title LIKE 'Raza%'
             OR title LIKE '%WhatsApp%'
        )
      GROUP BY url
      HAVING n > 1
    `);
    console.log(`  Shared IMAGE/VIDEO urls: ${shared.length}`);
    if (shared.length) {
      console.log(shared);
      process.exitCode = 1;
    }

    const summary = await prisma.$queryRawUnsafe(`
      SELECT u.email,
        COUNT(DISTINCT p.id) AS listings,
        COUNT(DISTINCT CASE WHEN m.type='IMAGE' THEN m.url END) AS uniq_photos,
        COUNT(DISTINCT CASE WHEN m.type='VIDEO' THEN m.url END) AS uniq_videos
      FROM users u
      JOIN properties p ON p.landlordId = u.id
      LEFT JOIN property_media m ON m.propertyId = p.id
      WHERE u.email LIKE '%hostel%' OR u.email = 'landlord@ciaonest.com'
      GROUP BY u.email
      ORDER BY u.email
    `);
    console.log('  Summary:');
    for (const row of summary) {
      console.log(
        `    ${row.email}: ${row.listings} listings, ${row.uniq_photos} photos, ${row.uniq_videos} videos`,
      );
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
