/**
 * @param {number} totalRooms
 * @param {number} availableRooms
 * @returns {'AVAILABLE'|'ALMOST_FULL'|'FULLY_OCCUPIED'}
 */
export function deriveOccupancyStatus(totalRooms, availableRooms) {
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

const STATUS_UI = {
  FULLY_OCCUPIED: { label: 'Fully occupied', cls: 'bg-slate-500/10 text-slate-600' },
  ALMOST_FULL: { label: 'Almost full', cls: 'bg-amber-500/10 text-amber-600' },
  AVAILABLE: { label: 'Available', cls: 'bg-emerald-500/10 text-emerald-600' },
};

/**
 * @param {number} totalRooms
 * @param {number} availableRooms
 */
export function occupancyStatusUi(totalRooms, availableRooms) {
  const key = deriveOccupancyStatus(totalRooms, availableRooms);
  return STATUS_UI[key];
}
