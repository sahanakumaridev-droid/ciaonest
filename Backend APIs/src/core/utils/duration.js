'use strict';

/**
 * Parse duration strings like 24h, 7d, 15m into milliseconds.
 * @param {string} str
 * @returns {number}
 */
function parseDurationMs(str) {
  const units = { d: 86_400_000, h: 3_600_000, m: 60_000, s: 1_000 };
  const match = /^(\d+)([dhms])$/.exec(str ?? '');
  if (!match) throw new Error(`Invalid duration string: "${str}"`);
  return parseInt(match[1], 10) * units[match[2]];
}

module.exports = { parseDurationMs };
