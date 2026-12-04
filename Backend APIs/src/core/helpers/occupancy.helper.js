'use strict';

/**
 * Derive occupancy status from room counts.
 *
 * Small properties (≤15 rooms): almost full when ≤25% rooms remain vacant.
 * Larger properties: 1 vacancy is still "available"; almost full only when ≤10% vacant.
 *
 * @param {number} totalRooms
 * @param {number} availableRooms
 * @returns {'AVAILABLE'|'ALMOST_FULL'|'FULLY_OCCUPIED'}
 */
function deriveOccupancyStatus(totalRooms, availableRooms) {
  const total = Math.max(1, Number(totalRooms) || 1);
  const available = Math.max(0, Number(availableRooms) || 0);

  if (available === 0) return 'FULLY_OCCUPIED';

  const vacancyRate = available / total;

  if (total > 15) {
    if (available <= 1) return 'AVAILABLE';
    if (vacancyRate <= 0.1) return 'ALMOST_FULL';
    return 'AVAILABLE';
  }

  if (vacancyRate <= 0.25) return 'ALMOST_FULL';
  return 'AVAILABLE';
}

module.exports = {
  deriveOccupancyStatus,
};
