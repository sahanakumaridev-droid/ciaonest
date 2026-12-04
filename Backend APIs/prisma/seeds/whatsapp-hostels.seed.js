'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { PrismaClient } = require('@prisma/client');

const SOURCE_ROOT = '/Users/sahanakumari/Downloads/whatapp ciaonest data';
const DEST_ROOT = path.join(__dirname, '../../uploads/whatsapp-hostels');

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
    mediaDates: ['20260911', '20260912'],
    documentMatch: (name) => name.toLowerCase().includes('four season') && name.toLowerCase().endsWith('.pdf'),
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
    mediaDates: ['20260720'],
    documentMatch: (name) => name.toLowerCase() === 'flyer.pdf',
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
];

function parseWaName(fileName) {
  const m = fileName.match(/^(PTT|IMG|VID|AUD|DOC)-(\d{8})-WA(\d+)/i);
  if (!m) return null;
  return { capturedDate: m[2], waSeq: parseInt(m[3], 10) };
}

function kindFromExt(fileName) {
  const e = path.extname(fileName).toLowerCase();
  if (e === '.opus' || e === '.mp3' || e === '.m4a') return 'AUDIO';
  if (e === '.mp4' || e === '.mov') return 'VIDEO';
  if (e === '.pdf' || e === '.xlsx' || e === '.docx') return 'DOCUMENT';
  return 'IMAGE';
}

function preferPath(existing, next) {
  if (!existing) return next;
  const score = (p) => (String(p).includes('/Media/') ? 1 : 0);
  return score(next) >= score(existing) ? next : existing;
}

function findDocument(matchFn) {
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
      else if (matchFn(ent.name)) found = { fileName: ent.name, sourcePath: preferPath(found?.sourcePath, full) };
    }
  };
  walk(SOURCE_ROOT);
  return found;
}

function collectDatedMedia(dates) {
  const want = new Set(dates);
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
      const parsed = parseWaName(ent.name);
      if (!parsed || !want.has(parsed.capturedDate)) continue;
      const prev = byName.get(ent.name);
      byName.set(ent.name, {
        fileName: ent.name,
        sourcePath: preferPath(prev?.sourcePath, full),
        ...parsed,
      });
    }
  };
  walk(SOURCE_ROOT);
  return [...byName.values()];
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
    return execFileSync('pdftotext', ['-layout', src, '-'], { encoding: 'utf8', maxBuffer: 2 * 1024 * 1024 }).trim();
  } catch {
    return null;
  }
}

async function seedWhatsappHostels(prisma) {
  let hostels = 0;
  let rooms = 0;
  let media = 0;

  for (const spec of HOSTELS) {
    const doc = findDocument(spec.documentMatch);
    const notes = doc ? pdfNotes(doc.sourcePath) : null;
    const hostel = await prisma.whatsappHostel.upsert({
      where: { slug: spec.slug },
      create: {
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
      update: {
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
    hostels += 1;

    await prisma.whatsappHostelRoom.deleteMany({ where: { hostelId: hostel.id } });
    await prisma.whatsappHostelRoom.createMany({
      data: spec.rooms.map((r) => ({ ...r, hostelId: hostel.id })),
    });
    rooms += spec.rooms.length;

    const files = collectDatedMedia(spec.mediaDates);
    if (doc) {
      files.push({
        fileName: doc.fileName,
        sourcePath: doc.sourcePath,
        capturedDate: spec.documentDate,
        waSeq: 0,
      });
    }

    for (const item of files) {
      const dest = path.join(DEST_ROOT, spec.slug, item.fileName);
      placeFile(item.sourcePath, dest);
      const rel = `/uploads/whatsapp-hostels/${spec.slug}/${item.fileName}`;
      const byteSize = fs.statSync(dest).size;
      await prisma.whatsappHostelMedia.upsert({
        where: { hostelId_fileName: { hostelId: hostel.id, fileName: item.fileName } },
        create: {
          hostelId: hostel.id,
          capturedDate: item.capturedDate || spec.documentDate,
          waSeq: item.waSeq || 0,
          fileName: item.fileName,
          kind: kindFromExt(item.fileName),
          mediaPath: rel,
          sourcePath: item.sourcePath,
          byteSize,
        },
        update: {
          capturedDate: item.capturedDate || spec.documentDate,
          waSeq: item.waSeq || 0,
          kind: kindFromExt(item.fileName),
          mediaPath: rel,
          sourcePath: item.sourcePath,
          byteSize,
        },
      });
      media += 1;
    }

    console.log(`  ✔ ${spec.name}: ${spec.rooms.length} rooms, ${files.length} files`);
  }

  console.log(`  WhatsApp hostels dump: ${hostels} hostels, ${rooms} rooms, ${media} files`);
}

async function main() {
  const prisma = new PrismaClient();
  try {
    await seedWhatsappHostels(prisma);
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

module.exports = { seedWhatsappHostels };
