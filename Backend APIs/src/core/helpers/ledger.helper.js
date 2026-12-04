'use strict';

const MS_PER_DAY = 86_400_000;

/** @param {Date|string} value */
function startOfDay(value) {
  const d = new Date(value);
  d.setHours(0, 0, 0, 0);
  return d;
}

/** @param {Date|string} value @param {number} months */
function addMonths(value, months) {
  const d = new Date(value);
  d.setMonth(d.getMonth() + months);
  return d;
}

/**
 * @param {Date|string} nextDueDate
 * @param {{ periodDueDate: Date|string, paidAt?: Date|string }|null|undefined} latestPayment
 */
function computeLedgerStatus(nextDueDate, latestPayment) {
  const today = startOfDay(new Date());
  const due = startOfDay(nextDueDate);
  const daysLeft = Math.round((due.getTime() - today.getTime()) / MS_PER_DAY);

  if (latestPayment?.periodDueDate) {
    const paidPeriod = startOfDay(latestPayment.periodDueDate);
    const coveredUntil = startOfDay(addMonths(paidPeriod, 1));
    if (today < coveredUntil && due.getTime() === coveredUntil.getTime()) {
      return { status: 'PAID', daysLeft };
    }
  }

  if (daysLeft < 0) return { status: 'OVERDUE', daysLeft };
  if (daysLeft <= 5) return { status: 'DUE_SOON', daysLeft };
  return { status: 'PENDING', daysLeft };
}

/** @param {Date|string} nextDueDate */
function advanceDueDate(nextDueDate) {
  return startOfDay(addMonths(nextDueDate, 1));
}

module.exports = {
  startOfDay,
  addMonths,
  advanceDueDate,
  computeLedgerStatus,
};
