'use strict';

/**
 * Import JSON export (from local SQLite) into production MySQL.
 * Usage: node scripts/import-local-export-to-mysql.js /path/to/export-dir
 */

const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

const EXPORT_DIR = process.argv[2] || path.join(__dirname, '_prod-sync-export');
const prisma = new PrismaClient();

/** Parent → child order for truncate/insert with FK checks off */
const TABLE_ORDER = [
  'users',
  'cities',
  'universities',
  'areas',
  'area_universities',
  'landlord_profiles',
  'student_profiles',
  'refresh_tokens',
  'properties',
  'property_universities',
  'property_amenities',
  'property_media',
  'property_leads',
  'property_analytics_daily',
  'saved_properties',
  'reviews',
  'review_media',
  'bookings',
  'complaints',
  'complaint_evidence',
  'complaint_responses',
  'message_threads',
  'message_thread_participants',
  'messages',
  'notifications',
  'jobs',
  'job_applications',
  'student_opportunities',
  'opportunity_submissions',
  'saved_opportunities',
  'coupons',
  'coupon_universities',
  'coupon_redemptions',
  'referrals',
  'blogs',
  'home_testimonials',
  'seo_page_metadata',
  'site_inquiries',
  'activity_logs',
  'landlord_ledgers',
  'landlord_ledger_payments',
  'landlord_ledger_payment_proofs',
  'landlord_ledger_reminders',
  'whatsapp_hostels',
  'whatsapp_hostel_rooms',
  'whatsapp_hostel_media',
  'whatsapp_recordings',
  'whatsapp_recording_media',
];

const JSON_COLUMNS = new Set([
  'notificationPrefs',
  'pendingReports',
  'customAmenities',
]);

function quoteIdent(name) {
  return `\`${name}\``;
}

function loadTable(name) {
  const file = path.join(EXPORT_DIR, `${name}.json`);
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function isEpochMs(value) {
  if (typeof value === 'number' && Number.isFinite(value) && value > 1e11) return true;
  if (typeof value === 'string' && /^\d{12,13}$/.test(value)) return true;
  return false;
}

function epochMsToMysqlDatetime(value) {
  const ms = Number(value);
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) return null;
  // UTC to match Prisma/MySQL TIMESTAMP storage
  return d.toISOString().slice(0, 19).replace('T', ' ');
}

function normalizeValue(col, value) {
  if (value === undefined) return null;
  if (value === null) return null;
  if (JSON_COLUMNS.has(col)) {
    if (typeof value === 'string') {
      try {
        JSON.parse(value);
        return value;
      } catch {
        return JSON.stringify(value);
      }
    }
    return JSON.stringify(value);
  }
  if (isEpochMs(value)) {
    return epochMsToMysqlDatetime(value);
  }
  return value;
}

async function existingTables() {
  const rows = await prisma.$queryRawUnsafe('SHOW TABLES');
  return new Set(rows.map((r) => Object.values(r)[0]));
}

async function truncateAll(tables) {
  await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 0');
  for (const t of [...tables].reverse()) {
    await prisma.$executeRawUnsafe(`TRUNCATE TABLE ${quoteIdent(t)}`);
  }
  await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 1');
}

async function insertTable(table) {
  const data = loadTable(table);
  if (!data || !data.rows.length) {
    console.log(`skip empty ${table}`);
    return 0;
  }

  const cols = data.columns;
  const colSql = cols.map(quoteIdent).join(', ');
  let inserted = 0;

  const BATCH = 50;
  for (let i = 0; i < data.rows.length; i += BATCH) {
    const chunk = data.rows.slice(i, i + BATCH);
    const placeholders = chunk
      .map(() => `(${cols.map(() => '?').join(', ')})`)
      .join(', ');
    const values = [];
    for (const row of chunk) {
      for (const c of cols) {
        values.push(normalizeValue(c, row[c]));
      }
    }
    const sql = `INSERT INTO ${quoteIdent(table)} (${colSql}) VALUES ${placeholders}`;
    await prisma.$executeRawUnsafe(sql, ...values);
    inserted += chunk.length;
  }

  if (cols.includes('id')) {
    const maxId = Math.max(...data.rows.map((r) => Number(r.id) || 0), 0);
    if (maxId > 0) {
      const next = Math.floor(maxId) + 1;
      await prisma.$executeRawUnsafe(
        `ALTER TABLE ${quoteIdent(table)} AUTO_INCREMENT = ${next}`
      );
    }
  }

  console.log(`ok ${inserted} ${table}`);
  return inserted;
}

async function main() {
  if (!fs.existsSync(path.join(EXPORT_DIR, '_manifest.json'))) {
    throw new Error(`Export not found: ${EXPORT_DIR}`);
  }

  const dbTables = await existingTables();
  const present = TABLE_ORDER.filter(
    (t) => fs.existsSync(path.join(EXPORT_DIR, `${t}.json`)) && dbTables.has(t)
  );
  const missingOnDb = TABLE_ORDER.filter(
    (t) => fs.existsSync(path.join(EXPORT_DIR, `${t}.json`)) && !dbTables.has(t)
  );
  if (missingOnDb.length) {
    console.warn('skip (table missing on MySQL):', missingOnDb.join(', '));
  }

  if (!present.length) throw new Error('No tables to import');
  console.log('Truncate+import', present.length, 'tables');

  await truncateAll(present);

  await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 0');
  let total = 0;
  for (const t of present) {
    total += await insertTable(t);
  }
  await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 1');

  const props = await prisma.property.count();
  const media = await prisma.propertyMedia.count();
  const users = await prisma.user.count();
  const withImages = await prisma.$queryRawUnsafe(`
    SELECT COUNT(DISTINCT p.id) AS c
    FROM properties p
    INNER JOIN property_media m ON m.propertyId = p.id AND m.type = 'IMAGE'
    WHERE p.status = 'ACTIVE'
  `);

  console.log({
    users,
    props,
    media,
    activeWithImages: Number(withImages[0]?.c || 0),
    totalRows: total,
  });
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
