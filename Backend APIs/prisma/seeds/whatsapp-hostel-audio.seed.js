'use strict';

/**
 * Copy hostel-day voice notes into local uploads and map them to hostels.
 * 12 Sep 2026 notes are left out: that day's photos are a car and a scooter ad.
 */

const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

const SOURCE_ROOT = '/Users/sahanakumari/Downloads/whatapp ciaonest data';
const DEST_ROOT = path.join(__dirname, '../../uploads/whatsapp-hostels');
const PUBLIC_BASE = (process.env.PUBLIC_BASE_URL ?? 'http://localhost:5000').replace(/\/$/, '');

const HOSTELS = [
  {
    slug: 'ymca-mall-road-girls-hostel',
    date: '20260720',
    titlePrefix: 'YMCA Mall Road Girls Hostel',
  },
  {
    slug: 'raza-boys-hostel',
    date: '20260911',
    titlePrefix: 'Raza Boys Hostel',
  },
];

function parseWaSeq(fileName) {
  const match = fileName.match(/-WA(\d+)/i);
  return match ? parseInt(match[1], 10) : 0;
}

function indexAudio(date) {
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
      if (ent.isDirectory()) {
        walk(full);
        continue;
      }
      if (!ent.name.includes(date)) continue;
      const ext = path.extname(ent.name).toLowerCase();
      if (!['.opus', '.ogg', '.mp3', '.m4a'].includes(ext)) continue;
      const prev = byName.get(ent.name);
      if (!prev || (full.includes('Voice Notes') && !prev.includes('Voice Notes'))) {
        byName.set(ent.name, full);
      }
    }
  };
  walk(SOURCE_ROOT);
  return [...byName.entries()].sort((a, b) => parseWaSeq(a[0]) - parseWaSeq(b[0]));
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

async function main() {
  const prisma = new PrismaClient();
  try {
    for (const spec of HOSTELS) {
      const hostel = await prisma.whatsappHostel.findUnique({ where: { slug: spec.slug } });
      if (!hostel) throw new Error(`Missing hostel ${spec.slug}`);

      const properties = await prisma.property.findMany({
        where: { title: { startsWith: spec.titlePrefix } },
        select: { id: true },
      });
      const files = indexAudio(spec.date);
      let added = 0;

      for (const [fileName, sourcePath] of files) {
        const dest = path.join(DEST_ROOT, spec.slug, fileName);
        placeFile(sourcePath, dest);
        const byteSize = fs.statSync(dest).size;
        const waSeq = parseWaSeq(fileName);
        const mediaPath = `/uploads/whatsapp-hostels/${spec.slug}/${fileName}`;
        const publicUrl = `${PUBLIC_BASE}${mediaPath}`;

        await prisma.whatsappHostelMedia.upsert({
          where: { hostelId_fileName: { hostelId: hostel.id, fileName } },
          update: { kind: 'AUDIO', mediaPath, sourcePath, byteSize, capturedDate: spec.date, waSeq },
          create: {
            hostelId: hostel.id,
            capturedDate: spec.date,
            waSeq,
            fileName,
            kind: 'AUDIO',
            mediaPath,
            sourcePath,
            byteSize,
          },
        });

        await prisma.whatsappRecording.upsert({
          where: { audioName: fileName },
          update: {
            capturedDate: spec.date,
            waSeq,
            audioPath: mediaPath,
            sourcePath,
            byteSize,
            hostelSlug: spec.slug,
          },
          create: {
            capturedDate: spec.date,
            waSeq,
            audioName: fileName,
            audioPath: mediaPath,
            sourcePath,
            byteSize,
            hostelSlug: spec.slug,
          },
        });

        for (const property of properties) {
          const existing = await prisma.propertyMedia.findFirst({
            where: { propertyId: property.id, url: publicUrl },
          });
          if (!existing) {
            await prisma.propertyMedia.create({
              data: {
                propertyId: property.id,
                type: 'AUDIO',
                url: publicUrl,
                sortOrder: 200 + waSeq,
              },
            });
          }
        }
        added += 1;
      }

      console.log(`  ✔ ${spec.slug}: ${added} voice notes → ${properties.length} listings`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
