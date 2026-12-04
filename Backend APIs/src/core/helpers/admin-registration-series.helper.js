'use strict';

/**
 * @param {Date} date
 */
function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * @param {Date} date
 * @returns {string} YYYY-MM-DD
 */
function toDateKey(date) {
  return startOfDay(date).toISOString().slice(0, 10);
}

/**
 * Daily student/landlord signups for the last N days (inclusive of today).
 *
 * @param {import('@prisma/client').PrismaClient} prisma
 * @param {number} [days]
 */
async function buildRegistrationSeries(prisma, days = 30) {
  const safeDays = Math.min(Math.max(days, 7), 90);
  const end = startOfDay(new Date());
  const start = new Date(end);
  start.setDate(start.getDate() - (safeDays - 1));

  const users = await prisma.user.findMany({
    where: {
      createdAt: { gte: start },
      role: { in: ['STUDENT', 'LANDLORD'] },
      status: { not: 'DELETED' },
    },
    select: { createdAt: true, role: true },
  });

  /** @type {Record<string, { date: string, students: number, landlords: number, total: number }>} */
  const buckets = {};

  for (let i = 0; i < safeDays; i += 1) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const key = toDateKey(d);
    buckets[key] = { date: key, students: 0, landlords: 0, total: 0 };
  }

  for (const user of users) {
    const key = toDateKey(user.createdAt);
    const bucket = buckets[key];
    if (!bucket) continue;
    if (user.role === 'STUDENT') bucket.students += 1;
    if (user.role === 'LANDLORD') bucket.landlords += 1;
    bucket.total += 1;
  }

  return Object.keys(buckets)
    .sort()
    .map((key) => buckets[key]);
}

module.exports = {
  buildRegistrationSeries,
  toDateKey,
  startOfDay,
};
