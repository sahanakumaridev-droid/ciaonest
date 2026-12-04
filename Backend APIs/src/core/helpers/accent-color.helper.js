'use strict';

const fs = require('fs');
const path = require('path');

let sharp;
try {
  // eslint-disable-next-line global-require
  sharp = require('sharp');
} catch {
  sharp = null;
}

const DEFAULT_ACCENT = '#1B3A5C';

/**
 * Pick a saturated dominant color from an image file.
 * @param {string} filePath
 * @returns {Promise<string>} hex #RRGGBB
 */
async function detectAccentColor(filePath) {
  if (!sharp || !filePath || !fs.existsSync(filePath)) {
    return DEFAULT_ACCENT;
  }

  try {
    const { data, info } = await sharp(filePath)
      .resize(80, 80, { fit: 'cover' })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const buckets = new Map();
    const channels = info.channels;

    for (let i = 0; i < data.length; i += channels) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = channels >= 4 ? data[i + 3] : 255;
      if (a < 128) continue;

      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const sat = max === 0 ? 0 : (max - min) / max;
      if (sat < 0.18) continue;
      if (max > 235 && min > 210) continue;

      const key = `${Math.round(r / 24) * 24},${Math.round(g / 24) * 24},${Math.round(b / 24) * 24}`;
      buckets.set(key, (buckets.get(key) || 0) + 1);
    }

    let bestKey = null;
    let bestCount = 0;
    for (const [key, count] of buckets) {
      if (count > bestCount) {
        bestCount = count;
        bestKey = key;
      }
    }

    if (!bestKey) return DEFAULT_ACCENT;
    const [rr, gg, bb] = bestKey.split(',').map(Number);
    return `#${[rr, gg, bb].map((n) => n.toString(16).padStart(2, '0')).join('')}`;
  } catch {
    return DEFAULT_ACCENT;
  }
}

/**
 * @param {string} hex
 */
function isValidHexColor(hex) {
  return /^#[0-9A-Fa-f]{6}$/.test(hex);
}

module.exports = { detectAccentColor, isValidHexColor, DEFAULT_ACCENT };
