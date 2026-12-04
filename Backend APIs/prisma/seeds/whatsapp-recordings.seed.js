'use strict';

/**
 * Dump WhatsApp voice notes + same-day images/videos/docs into local SQLite.
 * Match rule: same YYYYMMDD, then split media by WA sequence around each PTT.
 * Does not map to properties / universities.
 */

const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

const SOURCE_ROOT = '/Users/sahanakumari/Downloads/whatapp ciaonest data';
const DEST_ROOT = path.join(__dirname, '../../uploads/whatsapp-recordings');
const YEAR_PREFIX = '2026';

function parseWaName(fileName) {
  const m = fileName.match(/^(PTT|IMG|VID|AUD|DOC)-(\d{8})-WA(\d+)/i);
  if (!m) return null;
  return {
    kindHint: m[1].toUpperCase(),
    capturedDate: m[2],
    waSeq: parseInt(m[3], 10),
  };
}

function kindFromName(fileName, ext) {
  const e = ext.toLowerCase();
  if (e === '.opus' || e === '.mp3' || e === '.m4a' || e === '.ogg') return 'AUDIO';
  if (e === '.mp4' || e === '.mov' || e === '.3gp') return 'VIDEO';
  if (e === '.pdf' || e === '.xlsx' || e === '.xls' || e === '.docx') return 'DOCUMENT';
  return 'IMAGE';
}

function preferPath(existing, next) {
  const score = (p) => {
    const s = p.replace(/\\/g, '/');
    let n = 0;
    if (s.includes('/Media/')) n += 2;
    if (s.includes('WhatsApp Business Voice Notes')) n += 1;
    if (s.includes('WhatsApp Business Images')) n += 1;
    return n;
  };
  if (!existing) return next;
  return score(next) >= score(existing) ? next : existing;
}

function collectUniqueFiles(root) {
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
      if (!parsed) continue;
      if (!parsed.capturedDate.startsWith(YEAR_PREFIX)) continue;
      const prev = byName.get(ent.name);
      byName.set(ent.name, {
        fileName: ent.name,
        sourcePath: preferPath(prev?.sourcePath, full),
        ...parsed,
        ext: path.extname(ent.name),
      });
    }
  };
  walk(root);
  return [...byName.values()];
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

function assignMediaToRecordings(audios, media) {
  const sortedAudio = [...audios].sort((a, b) => a.waSeq - b.waSeq);
  const buckets = new Map(sortedAudio.map((a) => [a.fileName, []]));
  if (!sortedAudio.length) return buckets;

  const bounds = sortedAudio.map((a, i) => {
    const prev = i === 0 ? Number.NEGATIVE_INFINITY : Math.floor((sortedAudio[i - 1].waSeq + a.waSeq) / 2);
    const next =
      i === sortedAudio.length - 1
        ? Number.POSITIVE_INFINITY
        : Math.floor((a.waSeq + sortedAudio[i + 1].waSeq) / 2);
    return { audio: a, lo: prev, hi: next };
  });

  for (const item of media) {
    let placed = false;
    for (const b of bounds) {
      if (item.waSeq > b.lo && item.waSeq <= b.hi) {
        buckets.get(b.audio.fileName).push(item);
        placed = true;
        break;
      }
    }
    if (!placed) buckets.get(sortedAudio[sortedAudio.length - 1].fileName).push(item);
  }
  return buckets;
}

async function seedWhatsappRecordings(prisma) {
  const files = collectUniqueFiles(SOURCE_ROOT);
  const byDate = new Map();
  for (const f of files) {
    if (!byDate.has(f.capturedDate)) byDate.set(f.capturedDate, []);
    byDate.get(f.capturedDate).push(f);
  }

  let recordings = 0;
  let mediaCount = 0;
  let skippedDates = 0;

  for (const [capturedDate, dayFiles] of [...byDate.entries()].sort()) {
    const audios = dayFiles.filter((f) => kindFromName(f.fileName, f.ext) === 'AUDIO');
    const others = dayFiles.filter((f) => kindFromName(f.fileName, f.ext) !== 'AUDIO');
    if (!audios.length || !others.length) {
      skippedDates += 1;
      continue;
    }

    const buckets = assignMediaToRecordings(audios, others);
    for (const audio of audios) {
      const destAudio = path.join(DEST_ROOT, capturedDate, audio.fileName);
      placeFile(audio.sourcePath, destAudio);
      const relAudio = `/uploads/whatsapp-recordings/${capturedDate}/${audio.fileName}`;
      const size = fs.statSync(destAudio).size;

      const row = await prisma.whatsappRecording.upsert({
        where: { audioName: audio.fileName },
        create: {
          capturedDate,
          waSeq: audio.waSeq,
          audioName: audio.fileName,
          audioPath: relAudio,
          sourcePath: audio.sourcePath,
          byteSize: size,
        },
        update: {
          capturedDate,
          waSeq: audio.waSeq,
          audioPath: relAudio,
          sourcePath: audio.sourcePath,
          byteSize: size,
        },
      });

      recordings += 1;
      const attached = buckets.get(audio.fileName) || [];
      for (const item of attached) {
        const dest = path.join(DEST_ROOT, capturedDate, item.fileName);
        placeFile(item.sourcePath, dest);
        const kind = kindFromName(item.fileName, item.ext);
        const rel = `/uploads/whatsapp-recordings/${capturedDate}/${item.fileName}`;
        const byteSize = fs.statSync(dest).size;
        await prisma.whatsappRecordingMedia.upsert({
          where: {
            recordingId_fileName: { recordingId: row.id, fileName: item.fileName },
          },
          create: {
            recordingId: row.id,
            waSeq: item.waSeq,
            fileName: item.fileName,
            kind,
            mediaPath: rel,
            sourcePath: item.sourcePath,
            byteSize,
          },
          update: {
            waSeq: item.waSeq,
            kind,
            mediaPath: rel,
            sourcePath: item.sourcePath,
            byteSize,
          },
        });
        mediaCount += 1;
      }
    }
  }

  console.log(
    `  WhatsApp recordings dump: ${recordings} voice notes, ${mediaCount} matched files, skipped dates without both: ${skippedDates}`,
  );
}

async function main() {
  const prisma = new PrismaClient();
  try {
    await seedWhatsappRecordings(prisma);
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

module.exports = { seedWhatsappRecordings };
