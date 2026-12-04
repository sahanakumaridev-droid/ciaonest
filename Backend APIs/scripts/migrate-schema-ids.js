'use strict';

const fs = require('fs');
const path = require('path');

const schemaPath = path.join(__dirname, '../prisma/schema.prisma');
let s = fs.readFileSync(schemaPath, 'utf8');

s = s.replace(/@id @default\(cuid\(\)\)/g, '@id @default(autoincrement())');
s = s.replace(/(\n\s+id\s+)String(\s+@id @default\(autoincrement\(\)\))/g, '$1Int$2');

const fks = [
  'userId', 'landlordId', 'universityId', 'propertyId', 'studentId',
  'threadId', 'senderId', 'reviewId', 'moderatedById', 'complainantId',
  'complaintId', 'authorId', 'referrerId', 'referredUserId', 'jobId',
  'couponId', 'createdById',
];

for (const f of fks) {
  const re = new RegExp(`(\\n\\s+${f}\\s+)String(\\?)?`, 'g');
  s = s.replace(re, '$1Int$2');
}

fs.writeFileSync(schemaPath, s);
console.log('Schema IDs migrated to Int autoincrement');
