'use strict';

/**
 * Import today's WhatsApp Chat export folders from Downloads into CiaoNest listings.
 * Creates landlord + ACTIVE featured property + unique media (IMAGE/VIDEO).
 * Audio (.opus/.ogg) is intentionally NOT imported or deployed.
 *
 * Usage: node scripts/import-whatsapp-chats-listings.js
 */

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const { slugify } = require('../src/core/utils/slug');
const { DEMO_PASSWORD } = require('../prisma/seeds/users.seed');

const DOWNLOADS = path.join(process.env.HOME || '', 'Downloads');
const PROP_DIR = path.join(__dirname, '../uploads/properties');
const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS ?? '12', 10);
const MAX_IMAGES = 40;
const MAX_VIDEOS = 15;
const MAX_AUDIO = 0; // do not import/deploy audio

const prisma = new PrismaClient();

function ffmpegBin() {
  return ['/opt/homebrew/bin/ffmpeg', '/usr/local/bin/ffmpeg', 'ffmpeg'].find((b) => {
    if (b === 'ffmpeg') return true;
    return fs.existsSync(b);
  }) || 'ffmpeg';
}

function extractStill(videoPath, jpgPath) {
  if (fs.existsSync(jpgPath)) return jpgPath;
  const r = spawnSync(
    ffmpegBin(),
    ['-y', '-ss', '1', '-i', videoPath, '-frames:v', '1', '-q:v', '2', jpgPath],
    { stdio: 'ignore' },
  );
  if (r.status !== 0 || !fs.existsSync(jpgPath)) return null;
  return jpgPath;
}

function unzipTodaysChatZips() {
  if (!fs.existsSync(DOWNLOADS)) return 0;
  const zips = fs
    .readdirSync(DOWNLOADS)
    .filter((n) => n.startsWith('WhatsApp Chat with ') && n.endsWith('.zip'))
    .map((n) => path.join(DOWNLOADS, n))
    .filter((zp) => Date.now() - fs.statSync(zp).mtimeMs < 3 * 24 * 3600 * 1000);

  let extracted = 0;
  for (const zp of zips) {
    const dest = zp.replace(/\.zip$/i, '');
    fs.mkdirSync(dest, { recursive: true });
    const r = spawnSync('unzip', ['-o', '-q', zp, '-d', dest], { stdio: 'ignore' });
    if (r.status === 0) extracted++;
    else {
      // macOS ditto fallback
      const r2 = spawnSync('ditto', ['-x', '-k', zp, dest], { stdio: 'ignore' });
      if (r2.status === 0) extracted++;
    }
  }
  console.log(`Unzipped/refreshed ${extracted}/${zips.length} chat zips`);
  return extracted;
}

function listChatFolders() {
  if (!fs.existsSync(DOWNLOADS)) return [];
  return fs
    .readdirSync(DOWNLOADS, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name.startsWith('WhatsApp Chat with '))
    .map((d) => path.join(DOWNLOADS, d.name))
    .filter((dir) => {
      // prefer recently modified (last 3 days)
      const st = fs.statSync(dir);
      return Date.now() - st.mtimeMs < 3 * 24 * 3600 * 1000;
    });
}

function listLooseWhatsAppMedia() {
  if (!fs.existsSync(DOWNLOADS)) return { images: [], videos: [], audios: [] };
  const images = [];
  const videos = [];
  const audios = [];
  for (const name of fs.readdirSync(DOWNLOADS)) {
    const full = path.join(DOWNLOADS, name);
    if (!fs.statSync(full).isFile()) continue;
    const recent = Date.now() - fs.statSync(full).mtimeMs < 14 * 24 * 3600 * 1000;
    if (!recent) continue;
    if (
      (name.startsWith('WhatsApp Image') || name.startsWith('WhatsApp Photo')) &&
      /\.(jpe?g|png|webp)$/i.test(name)
    ) {
      images.push(full);
    } else if (name.startsWith('WhatsApp Video') && /\.(mp4|mov|mkv)$/i.test(name)) {
      videos.push(full);
    } else if (
      (name.startsWith('WhatsApp Ptt') ||
        name.startsWith('WhatsApp Audio') ||
        name.startsWith('WhatsApp Voice')) &&
      /\.(opus|ogg|m4a|mp3|aac|amr)$/i.test(name)
    ) {
      audios.push(full);
    }
  }
  images.sort();
  videos.sort();
  audios.sort();
  return { images, videos, audios };
}

function contactFromFolder(dir) {
  const name = path.basename(dir).replace(/^WhatsApp Chat with /, '');
  const phoneMatch = name.match(/\+?92[\s-]?\d{2,3}[\s-]?\d{7}|\d{10,12}/);
  let phone = phoneMatch ? phoneMatch[0].replace(/[^\d+]/g, '') : null;
  if (phone && !phone.startsWith('+') && phone.startsWith('92')) phone = `+${phone}`;
  if (phone && !phone.startsWith('+') && phone.length === 10) phone = `+92${phone}`;
  return { displayName: name.trim(), phone };
}

function findChatTxt(dir) {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.txt'));
  const preferred = files.find((f) => f.startsWith('WhatsApp Chat'));
  return preferred ? path.join(dir, preferred) : files[0] ? path.join(dir, files[0]) : null;
}

function stripMsg(line) {
  // 22/07/2026, 4:39 pm - Name: message
  const m = line.match(/^\d{1,2}\/\d{1,2}\/\d{2,4},?\s+.*? - (?:[^:]+:\s*)?(.*)$/);
  return (m ? m[1] : line).trim();
}

function parseChat(text, fallbackName) {
  const lines = text.split(/\r?\n/).map(stripMsg).filter(Boolean);
  const body = lines.join('\n');
  const lower = body.toLowerCase();

  // rents
  const rents = [];
  const rentRe =
    /(?:rs\.?|pkr|rent)?\s*([0-9]{2,3}(?:,[0-9]{3})+|[0-9]{4,6})\s*(?:\/|-)?\s*(?:pkr|rs\.?)?/gi;
  let rm;
  while ((rm = rentRe.exec(body)) && rents.length < 12) {
    const n = Number(String(rm[1]).replace(/,/g, ''));
    if (n >= 5000 && n <= 150000) rents.push(n);
  }
  // seater lines: "2 seater 14000"
  const seaterRe = /(\d)\s*seater[^0-9]{0,20}([0-9]{4,6})/gi;
  while ((rm = seaterRe.exec(body))) {
    const n = Number(rm[2]);
    if (n >= 5000 && n <= 150000) rents.push(n);
  }
  const monthlyRent = rents.length ? Math.min(...rents) : 15000;

  let genderType = 'MIXED';
  if (/\bgirls?\b|\bfemale\b|\bladies\b/i.test(body)) genderType = 'FEMALE';
  else if (/\bboys?\b|\bmale\b/i.test(body)) genderType = 'MALE';

  let city = 'Lahore';
  if (/islamabad|rawalpindi|isb\b/i.test(body) || /islamabad/i.test(fallbackName)) city = 'Islamabad';
  else if (/karachi/i.test(body)) city = 'Karachi';
  else if (/lahore/i.test(body) || /lahore/i.test(fallbackName)) city = 'Lahore';

  let area = city;
  const areaHints = [
    'johar town',
    'township',
    'gulberg',
    'dha',
    'bahria',
    'mall road',
    'model town',
    'garden town',
    'faisal town',
    'wapda town',
    'cantt',
    'g-11',
    'g-13',
    'h-13',
    'i-8',
    'f-10',
    'blue area',
  ];
  for (const a of areaHints) {
    if (lower.includes(a) || fallbackName.toLowerCase().includes(a)) {
      area = a.replace(/\b\w/g, (c) => c.toUpperCase());
      break;
    }
  }

  const amenities = [];
  if (/wifi|wi-fi|internet/i.test(body)) amenities.push('WIFI');
  if (/mess|meal|food|breakfast|dinner/i.test(body)) amenities.push('MESS');
  if (/\bac\b|air.?cond/i.test(body)) amenities.push('AC');
  if (/laundry|wash/i.test(body)) amenities.push('LAUNDRY');
  if (/parking/i.test(body)) amenities.push('PARKING');
  if (/generator|ups|backup/i.test(body)) amenities.push('GENERATOR');
  if (/security|cctv|guard/i.test(body)) amenities.push('SECURITY');
  if (/study/i.test(body)) amenities.push('STUDY_AREA');

  const useful = lines
    .filter((l) => !/omitted|end-to-end encrypted|\.vcf|\(file attached\)/i.test(l))
    .filter((l) => l.length > 8)
    .slice(0, 40);
  const description =
    useful.join(' ').replace(/\s+/g, ' ').trim().slice(0, 1800) ||
    `${fallbackName} — student accommodation listed via WhatsApp. Contact landlord through CiaoNest.`;

  let title = fallbackName
    .replace(/\+92[\s-]?\d{2,3}[\s-]?\d{7}/g, '')
    .replace(/\(\s*1\s*\)/g, '')
    .replace(/[_\s]+/g, ' ')
    .trim();
  if (!title || title.length < 4) title = `Hostel — ${city}`;
  if (!/hostel|hotel|apartment|room|residence|boys|girls/i.test(title)) {
    title = `${title} Hostel`;
  }
  if (title.length > 90) title = title.slice(0, 90).trim();

  const propertyType = /hotel|apartment|suite|opal/i.test(title + body)
    ? 'APARTMENT'
    : 'HOSTEL';

  return {
    title,
    description,
    monthlyRent,
    genderType,
    city,
    area,
    amenities,
    propertyType,
  };
}

function collectMedia(dir) {
  const images = [];
  const videos = [];
  const audios = [];
  for (const f of fs.readdirSync(dir)) {
    const full = path.join(dir, f);
    if (!fs.statSync(full).isFile()) continue;
    const fl = f.toLowerCase();
    if (/\.(jpe?g|png|webp)$/.test(fl) && !/sticker/i.test(f)) images.push(full);
    else if (/\.(mp4|mov|3gp)$/.test(fl)) videos.push(full);
    else if (/\.(ogg|opus|mp3|m4a|aac)$/.test(fl)) audios.push(full);
  }
  images.sort();
  videos.sort();
  audios.sort();
  return { images, videos, audios };
}

async function ensureLandlord(contact) {
  const emailLocal = (contact.phone || contact.displayName)
    .replace(/[^\w]+/g, '.')
    .replace(/^\.+|\.+$/g, '')
    .toLowerCase()
    .slice(0, 40);
  const email = `${emailLocal || 'landlord'}.chat@ciaonest.local`;

  let user = await prisma.user.findUnique({ where: { email } });
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, BCRYPT_ROUNDS);
  if (!user) {
    user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        role: 'LANDLORD',
        status: 'ACTIVE',
        emailVerified: true,
        displayName: contact.displayName.slice(0, 80),
      },
    });
  }

  let profile = await prisma.landlordProfile.findUnique({ where: { userId: user.id } });
  if (!profile) {
    // phone must be unique if set
    let phone = contact.phone;
    if (phone) {
      const taken = await prisma.landlordProfile.findFirst({ where: { phone } });
      if (taken) phone = null;
    }
    profile = await prisma.landlordProfile.create({
      data: {
        userId: user.id,
        fullName: contact.displayName.slice(0, 80),
        phone,
        businessName: contact.displayName.slice(0, 120),
        city: 'Lahore',
        verificationStatus: 'APPROVED',
        verifiedAt: new Date(),
        cnicStatus: 'APPROVED',
      },
    });
  } else if (profile.verificationStatus !== 'APPROVED') {
    await prisma.landlordProfile.update({
      where: { id: profile.id },
      data: { verificationStatus: 'APPROVED', verifiedAt: new Date() },
    });
  }
  return user;
}

async function ensureListing(landlordId, parsed, phone) {
  let baseSlug = slugify(parsed.title);
  if (!baseSlug) baseSlug = `hostel-${Date.now()}`;
  let slug = baseSlug;
  let n = 2;
  while (await prisma.property.findUnique({ where: { slug } })) {
    // if same landlord owns it, reuse
    const existing = await prisma.property.findUnique({ where: { slug } });
    if (existing && existing.landlordId === landlordId) return existing;
    slug = `${baseSlug}-${n++}`;
  }

  const property = await prisma.property.create({
    data: {
      landlordId,
      title: parsed.title,
      slug,
      description: parsed.description,
      propertyType: parsed.propertyType,
      genderType: parsed.genderType,
      city: parsed.city,
      area: parsed.area,
      address: phone ? `${parsed.area}, ${parsed.city} · ${phone}` : `${parsed.area}, ${parsed.city}`,
      monthlyRent: parsed.monthlyRent,
      securityDeposit: parsed.monthlyRent,
      totalRooms: 1,
      availableRooms: 1,
      occupancyStatus: 'AVAILABLE',
      status: 'ACTIVE',
      isFeatured: true,
      submittedAt: new Date(),
      approvedAt: new Date(),
      customAmenities: [],
    },
  });

  for (const amenity of parsed.amenities) {
    try {
      await prisma.propertyAmenity.create({
        data: { propertyId: property.id, amenity },
      });
    } catch {
      /* ignore duplicate */
    }
  }
  return property;
}

function copyUnique(src, destName) {
  fs.mkdirSync(PROP_DIR, { recursive: true });
  const dest = path.join(PROP_DIR, destName);
  if (!fs.existsSync(dest)) fs.copyFileSync(src, dest);
  return `/uploads/properties/${destName}`;
}

async function attachMedia(property, media, prefix) {
  await prisma.propertyMedia.deleteMany({
    where: { propertyId: property.id, type: { in: ['IMAGE', 'VIDEO', 'AUDIO'] } },
  });

  const items = [];
  let order = 0;

  // images
  for (const src of media.images.slice(0, MAX_IMAGES)) {
    const destName = `${prefix}-${path.basename(src)}`;
    const url = copyUnique(src, destName);
    items.push({ type: 'IMAGE', url, sortOrder: order++ });
  }

  // videos (+ stills if no images)
  for (const src of media.videos.slice(0, MAX_VIDEOS)) {
    const destName = `${prefix}-${path.basename(src)}`;
    const url = copyUnique(src, destName);
    items.push({ type: 'VIDEO', url, sortOrder: order++ });
    if (media.images.length === 0) {
      const stillName = `${prefix}-${path.basename(src).replace(/\.[^.]+$/, '')}-still.jpg`;
      const stillPath = path.join(PROP_DIR, stillName);
      const ok = extractStill(path.join(PROP_DIR, destName), stillPath);
      if (ok) items.push({ type: 'IMAGE', url: `/uploads/properties/${stillName}`, sortOrder: order++ });
    }
  }

  // audio intentionally skipped (not deployed)

  for (const row of items) {
    await prisma.propertyMedia.create({
      data: { propertyId: property.id, type: row.type, url: row.url, sortOrder: row.sortOrder },
    });
  }
  return items;
}

async function fillNoPhotoFromLoose(summary) {
  const loose = listLooseWhatsAppMedia();
  console.log(
    `Loose Downloads media: img ${loose.images.length} vid ${loose.videos.length} aud ${loose.audios.length}`,
  );
  if (!loose.images.length && !loose.videos.length && !loose.audios.length) return;

  const noPhoto = await prisma.property.findMany({
    where: {
      id: { gte: 25 },
      status: 'ACTIVE',
      media: { none: { type: 'IMAGE' } },
    },
    orderBy: { id: 'asc' },
  });

  let imgIdx = 0;
  let vidIdx = 0;
  let audIdx = 0;
  for (const property of noPhoto) {
    const takeImg = loose.images.slice(imgIdx, imgIdx + 4);
    const takeVid = loose.videos.slice(vidIdx, vidIdx + 1);
    const takeAud = loose.audios.slice(audIdx, audIdx + 2);
    if (!takeImg.length && !takeVid.length && !takeAud.length) break;
    imgIdx += takeImg.length;
    vidIdx += takeVid.length;
    audIdx += takeAud.length;
    const attached = await attachMedia(
      property,
      { images: takeImg, videos: takeVid, audios: takeAud },
      `wa${property.id}-loose`,
    );
    console.log(
      `＋ filled #${property.id} from loose | img ${attached.filter((a) => a.type === 'IMAGE').length}`,
    );
  }
}

async function main() {
  unzipTodaysChatZips();
  const folders = listChatFolders();
  console.log(`Found ${folders.length} WhatsApp chat folders`);
  fs.mkdirSync(PROP_DIR, { recursive: true });

  let created = 0;
  let skipped = 0;
  const summary = [];

  for (const dir of folders) {
    const contact = contactFromFolder(dir);
    const chatPath = findChatTxt(dir);
    if (!chatPath) {
      console.log('skip (no chat txt):', path.basename(dir));
      skipped++;
      continue;
    }
    const text = fs.readFileSync(chatPath, 'utf8');
    const media = collectMedia(dir);
    const hasVisual = media.images.length + media.videos.length > 0;
    const hasAny = hasVisual || media.audios.length > 0 || text.length > 200;
    if (!hasAny) {
      console.log('skip (empty):', path.basename(dir));
      skipped++;
      continue;
    }

    const parsed = parseChat(text, contact.displayName);
    // Prefer named hostels over bare phone titles when folder has a business name
    if (/^\+?92/.test(contact.displayName) && parsed.title.includes('Hostel') === false) {
      // keep parsed
    }

    const landlord = await ensureLandlord(contact);
    const property = await ensureListing(landlord.id, parsed, contact.phone);
    const prefix = `wa${property.id}`;
    const attached = await attachMedia(property, media, prefix);

    const imgCount = attached.filter((a) => a.type === 'IMAGE').length;
    const audCount = attached.filter((a) => a.type === 'AUDIO').length;
    console.log(
      `✔ #${property.id} ${property.title.slice(0, 50)} | rent ${parsed.monthlyRent} | img ${imgCount}/${media.images.length} vid ${Math.min(media.videos.length, MAX_VIDEOS)}/${media.videos.length} aud ${audCount}/${media.audios.length}`,
    );
    summary.push({
      id: property.id,
      title: property.title,
      rent: parsed.monthlyRent,
      images: imgCount,
      phone: contact.phone,
    });
    created++;
  }

  await fillNoPhotoFromLoose(summary);

  console.log('\nDONE', { created, skipped, totalFolders: folders.length });
  console.log(JSON.stringify(summary.slice(0, 15), null, 2));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
