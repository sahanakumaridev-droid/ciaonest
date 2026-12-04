'use strict';

/**
 * Curated WhatsApp dump — housing only.
 * The Business export mixes cars, honey, AC ads, homework, 2023 voice notes.
 * This file lists files we verified (PDF text or photo content).
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { PrismaClient } = require('@prisma/client');

const SOURCE_ROOT = '/Users/sahanakumari/Downloads/whatapp ciaonest data';
const HOSTEL_DEST = path.join(__dirname, '../../uploads/whatsapp-hostels');
const REC_DEST = path.join(__dirname, '../../uploads/whatsapp-recordings');

const HOSTELS = [
  {
    slug: 'four-season-girls-hostel',
    name: 'The Four Season Girls Hostel',
    city: 'Lahore',
    address: null,
    phone: '03170000369',
    email: null,
    website: null,
    documentDate: '20260912',
    documentMatch: (name) => name.toLowerCase().includes('four season') && name.toLowerCase().endsWith('.pdf'),
    extraFiles: [
      'IMG-20260912-WA0017.jpg',
      'IMG-20260912-WA0018.jpg',
      'IMG-20260912-WA0019.jpg',
      'IMG-20260912-WA0020.jpg',
      'IMG-20260912-WA0021.jpg',
      'IMG-20260912-WA0022.jpg',
      'IMG-20260912-WA0023.jpg',
      'IMG-20260912-WA0025.jpg',
      'IMG-20260912-WA0027.jpg',
      'IMG-20260912-WA0028.jpg',
      'IMG-20260912-WA0029.jpg',
      'IMG-20260912-WA0030.jpg',
      'IMG-20260912-WA0031.jpg',
      'IMG-20260912-WA0032.jpg',
      'IMG-20260912-WA0033.jpg',
    ],
    rooms: [
      { label: 'Two seater', beds: 2, bathType: 'Attach washroom', monthlyRent: 37000, securityDeposit: 37000, admissionFee: 4000 },
      { label: 'Three seater', beds: 3, bathType: 'Attach washroom', monthlyRent: 35000, securityDeposit: 35000, admissionFee: 4000 },
      { label: 'Four seater', beds: 4, bathType: 'Attach washroom', monthlyRent: 32500, securityDeposit: 32500, admissionFee: 4000 },
      { label: 'Five seater', beds: 5, bathType: 'Attach washroom', monthlyRent: 31000, securityDeposit: 31000, admissionFee: 4000 },
      { label: 'Six seater', beds: 6, bathType: 'Attach washroom', monthlyRent: 28000, securityDeposit: 28000, admissionFee: 4000 },
      { label: 'Single seater', beds: 1, bathType: 'Common washroom', monthlyRent: 37000, securityDeposit: 37000, admissionFee: 4000 },
      { label: 'Three seater', beds: 3, bathType: 'Common washroom', monthlyRent: 30000, securityDeposit: 30000, admissionFee: 4000 },
      { label: 'Four seater', beds: 4, bathType: 'Common washroom', monthlyRent: 28500, securityDeposit: 28500, admissionFee: 4000 },
      { label: 'Five seater', beds: 5, bathType: 'Common washroom', monthlyRent: 26500, securityDeposit: 26500, admissionFee: 4000 },
      { label: 'Six seater', beds: 6, bathType: 'Common washroom', monthlyRent: 25500, securityDeposit: 25500, admissionFee: 4000 },
    ],
  },
  {
    slug: 'ymca-mall-road-girls-hostel',
    name: 'YMCA Mall Road Girls Hostel',
    city: 'Lahore',
    address: 'YMCA, Sharah e Quaid e Azam, Mall Rd, Lahore',
    phone: '+92 325 7908028',
    email: 'contact@ymcahostellhr.com',
    website: 'www.ymcahostellhr.com',
    documentDate: '20260720',
    documentMatch: (name) => name.toLowerCase() === 'flyer.pdf',
    extraFiles: [
      'VID-20260720-WA0003.mp4',
      'IMG-20260720-WA0004.jpg',
      'IMG-20260720-WA0005.jpg',
      'IMG-20260720-WA0006.jpg',
      'IMG-20260720-WA0007.jpg',
      'IMG-20260720-WA0008.jpg',
      'IMG-20260720-WA0009.jpg',
    ],
    rooms: [
      { label: '2 bed en suite AC', beds: 2, bathType: 'En suite + AC', monthlyRent: 29000, securityDeposit: 29000, admissionFee: null },
      { label: '3 bed en suite AC', beds: 3, bathType: 'En suite + AC', monthlyRent: 26000, securityDeposit: 26000, admissionFee: null },
      { label: '4 bed en suite AC', beds: 4, bathType: 'En suite + AC', monthlyRent: 23750, securityDeposit: 23750, admissionFee: null },
      { label: '12 bed en suite', beds: 12, bathType: 'En suite, no AC', monthlyRent: 15000, securityDeposit: 15000, admissionFee: null },
      { label: '2 bed shared bath', beds: 2, bathType: 'Shared bath', monthlyRent: 25000, securityDeposit: 25000, admissionFee: null },
      { label: '3 bed shared bath', beds: 3, bathType: 'Shared bath', monthlyRent: 23000, securityDeposit: 23000, admissionFee: null },
      { label: '4 bed shared bath', beds: 4, bathType: 'Shared bath', monthlyRent: 21000, securityDeposit: 21000, admissionFee: null },
      { label: '5 bed shared bath', beds: 5, bathType: 'Shared bath', monthlyRent: 19000, securityDeposit: 19000, admissionFee: null },
      { label: '6 bed shared bath', beds: 6, bathType: 'Shared bath', monthlyRent: 17000, securityDeposit: 17000, admissionFee: null },
    ],
  },
  {
    slug: 'raza-boys-hostel',
    name: 'Raza Boys Hostel',
    city: 'Lahore',
    address: '392, 3/B-2, Township, Lahore',
    phone: '03004407584',
    email: 'haidraza7786@gmail.com',
    website: null,
    documentDate: '20260911',
    documentMatch: null,
    extraFiles: [
      'IMG-20260911-WA0000.jpg',
      'IMG-20260911-WA0001.jpg',
      'IMG-20260911-WA0002.jpg',
      'IMG-20260911-WA0029.jpg',
      'IMG-20260911-WA0030.jpg',
      'IMG-20260911-WA0031.jpg',
      'IMG-20260911-WA0032.jpg',
    ],
    rooms: [
      { label: 'Seat (flyer range)', beds: 1, bathType: null, monthlyRent: 7000, securityDeposit: null, admissionFee: null },
      { label: 'Seat (flyer range high)', beds: 1, bathType: null, monthlyRent: 14000, securityDeposit: null, admissionFee: null },
    ],
  },
];

/** Voice note + only the media that follows it in the same WhatsApp sequence. */
const RECORDINGS = [
  {
    audioName: 'PTT-20260720-WA0002.opus',
    hostelSlug: 'ymca-mall-road-girls-hostel',
    capturedDate: '20260720',
    waSeq: 2,
    media: [
      'VID-20260720-WA0003.mp4',
      'IMG-20260720-WA0004.jpg',
      'IMG-20260720-WA0005.jpg',
      'IMG-20260720-WA0006.jpg',
      'IMG-20260720-WA0007.jpg',
      'IMG-20260720-WA0008.jpg',
      'IMG-20260720-WA0009.jpg',
    ],
  },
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
  walk(SOURCE_ROOT);
  return byName;
}

function kindFromName(fileName) {
  const e = path.extname(fileName).toLowerCase();
  if (e === '.opus' || e === '.ogg' || e === '.mp3' || e === '.m4a') return 'AUDIO';
  if (e === '.mp4' || e === '.mov') return 'VIDEO';
  if (e === '.pdf' || e === '.xlsx' || e === '.docx') return 'DOCUMENT';
  return 'IMAGE';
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

function pdfNotes(src) {
  try {
    return execFileSync('pdftotext', ['-layout', src, '-'], {
      encoding: 'utf8',
      maxBuffer: 2 * 1024 * 1024,
    }).trim();
  } catch {
    return null;
  }
}

function findDocument(index, matchFn) {
  if (!matchFn) return null;
  for (const [name, src] of index.entries()) {
    if (matchFn(name)) return { fileName: name, sourcePath: src };
  }
  return null;
}

function parseWaSeq(fileName) {
  const m = fileName.match(/-WA(\d+)/i);
  return m ? parseInt(m[1], 10) : 0;
}

async function seedCurated(prisma) {
  await prisma.whatsappRecordingMedia.deleteMany();
  await prisma.whatsappRecording.deleteMany();
  await prisma.whatsappHostelMedia.deleteMany();
  await prisma.whatsappHostelRoom.deleteMany();
  await prisma.whatsappHostel.deleteMany();

  const index = indexSources();

  for (const spec of HOSTELS) {
    const doc = findDocument(index, spec.documentMatch);
    const notes = doc ? pdfNotes(doc.sourcePath) : spec.name;
    const hostel = await prisma.whatsappHostel.create({
      data: {
        slug: spec.slug,
        name: spec.name,
        city: spec.city,
        address: spec.address,
        phone: spec.phone,
        email: spec.email,
        website: spec.website,
        documentDate: spec.documentDate,
        notes,
      },
    });
    await prisma.whatsappHostelRoom.createMany({
      data: spec.rooms.map((r) => ({ ...r, hostelId: hostel.id })),
    });

    const files = [...spec.extraFiles];
    if (doc) files.unshift(doc.fileName);

    for (const fileName of files) {
      const src = index.get(fileName) || (doc && doc.fileName === fileName ? doc.sourcePath : null);
      if (!src || !fs.existsSync(src)) {
        console.warn(`  missing ${fileName}`);
        continue;
      }
      const dest = path.join(HOSTEL_DEST, spec.slug, fileName);
      placeFile(src, dest);
      await prisma.whatsappHostelMedia.create({
        data: {
          hostelId: hostel.id,
          capturedDate: spec.documentDate,
          waSeq: parseWaSeq(fileName),
          fileName,
          kind: kindFromExt(fileName),
          mediaPath: `/uploads/whatsapp-hostels/${spec.slug}/${fileName}`,
          sourcePath: src,
          byteSize: fs.statSync(dest).size,
        },
      });
    }
    console.log(`  ✔ hostel ${spec.name}`);
  }

  for (const rec of RECORDINGS) {
    const src = index.get(rec.audioName);
    if (!src) {
      console.warn(`  missing audio ${rec.audioName}`);
      continue;
    }
    const dest = path.join(REC_DEST, rec.capturedDate, rec.audioName);
    placeFile(src, dest);
    const row = await prisma.whatsappRecording.create({
      data: {
        capturedDate: rec.capturedDate,
        waSeq: rec.waSeq,
        audioName: rec.audioName,
        audioPath: `/uploads/whatsapp-recordings/${rec.capturedDate}/${rec.audioName}`,
        sourcePath: src,
        byteSize: fs.statSync(dest).size,
        hostelSlug: rec.hostelSlug,
      },
    });
    for (const fileName of rec.media) {
      const msrc = index.get(fileName);
      if (!msrc) continue;
      const mdest = path.join(REC_DEST, rec.capturedDate, fileName);
      placeFile(msrc, mdest);
      await prisma.whatsappRecordingMedia.create({
        data: {
          recordingId: row.id,
          waSeq: parseWaSeq(fileName),
          fileName,
          kind: kindFromExt(fileName),
          mediaPath: `/uploads/whatsapp-recordings/${rec.capturedDate}/${fileName}`,
          sourcePath: msrc,
          byteSize: fs.statSync(mdest).size,
        },
      });
    }
    console.log(`  ✔ recording ${rec.audioName} → ${rec.media.length} files`);
  }

  const h = await prisma.whatsappHostel.count();
  const r = await prisma.whatsappRecording.count();
  const hm = await prisma.whatsappHostelMedia.count();
  console.log(`  Curated dump: ${h} hostels, ${hm} hostel files, ${r} recordings (2023/ads/cars excluded)`);
}

function kindFromExt(fileName) {
  return kindFromName(fileName);
}

async function main() {
  const prisma = new PrismaClient();
  try {
    await seedCurated(prisma);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { seedCurated };
