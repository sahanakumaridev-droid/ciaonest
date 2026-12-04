'use strict';

const prisma = require('../../config/database');

/**
 * Recalculate property averageRating and reviewCount from approved reviews.
 * @param {number} propertyId
 * @param {import('@prisma/client').Prisma.TransactionClient} [tx]
 */
async function recalcPropertyRating(propertyId, tx) {
  const db = tx ?? prisma;
  const agg = await db.review.aggregate({
    where: { propertyId, status: 'APPROVED' },
    _avg: { overallRating: true },
    _count: { id: true },
  });

  await db.property.update({
    where: { id: propertyId },
    data: {
      averageRating: agg._avg.overallRating,
      reviewCount: agg._count.id,
    },
  });
}

module.exports = { recalcPropertyRating };
