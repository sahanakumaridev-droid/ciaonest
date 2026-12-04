'use strict';

const fs = require('fs');
const path = require('path');
const logger = require('../../config/logger');

let sharp;
try {
  // eslint-disable-next-line global-require
  sharp = require('sharp');
} catch {
  sharp = null;
}

/**
 * @param {number} value
 * @param {number} min
 * @param {number} max
 */
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Resolve CiaoNest logo used for property image watermarks.
 * @returns {string|null}
 */
function resolveWatermarkLogoPath() {
  const custom = process.env.WATERMARK_LOGO_PATH?.trim();
  if (custom) {
    if (fs.existsSync(custom)) return custom;
    logger.warn('WATERMARK_LOGO_PATH not found', { path: custom });
  }

  const bundled = path.join(__dirname, '../../uploads/assets/watermark-logo.png');
  if (fs.existsSync(bundled)) return bundled;

  const emailLogo = path.join(__dirname, '../../emails/assets/icon.png');
  if (fs.existsSync(emailLogo)) return emailLogo;

  const legacyEmailLogo = path.join(__dirname, '../../emails/assets/favicon.jpg');
  if (fs.existsSync(legacyEmailLogo)) return legacyEmailLogo;

  return null;
}

/**
 * Build a resized logo buffer with applied opacity (alpha multiply).
 * @param {string} logoPath
 * @param {number} targetSize
 * @param {number} opacity 0–1
 * @returns {Promise<Buffer|null>}
 */
async function buildLogoOverlay(logoPath, targetSize, opacity) {
  const { data, info } = await sharp(logoPath)
    .resize(targetSize, targetSize, {
      fit: 'inside',
      withoutEnlargement: false,
    })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  for (let i = 3; i < data.length; i += 4) {
    data[i] = Math.round(data[i] * opacity);
  }

  return sharp(data, {
    raw: {
      width: info.width,
      height: info.height,
      channels: 4,
    },
  })
    .png()
    .toBuffer();
}

/**
 * @param {string} filePath
 * @returns {'png'|'webp'|'jpeg'}
 */
function outputFormatFromPath(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.png') return 'png';
  if (ext === '.webp') return 'webp';
  return 'jpeg';
}

/**
 * Encode watermarked image matching the upload file extension.
 * @param {import('sharp').Sharp} pipeline
 * @param {'png'|'webp'|'jpeg'} format
 * @param {string} outPath
 */
async function writePreservingFormat(pipeline, format, outPath) {
  if (format === 'png') return pipeline.png().toFile(outPath);
  if (format === 'webp') return pipeline.webp({ quality: 90 }).toFile(outPath);
  return pipeline.jpeg({ quality: 90, mozjpeg: true }).toFile(outPath);
}

/**
 * Overlay the company logo in the center of a property image (in place).
 * Failures are logged and skipped so uploads still succeed.
 *
 * @param {string} filePath Absolute path to the saved upload
 * @returns {Promise<boolean>} true if watermark applied
 */
async function applyPropertyImageWatermark(filePath) {
  if (process.env.WATERMARK_ENABLED === 'false') return false;

  if (!sharp) {
    logger.warn('sharp unavailable — skipping property image watermark');
    return false;
  }

  if (!filePath || !fs.existsSync(filePath)) return false;

  const logoPath = resolveWatermarkLogoPath();
  if (!logoPath) {
    logger.warn('Watermark logo not found — skipping property image watermark');
    return false;
  }

  const opacity = clamp(Number.parseFloat(process.env.WATERMARK_OPACITY ?? '0.7') || 0.7, 0.05, 1);
  // Fixed 80×80 logo — do not scale with photo dimensions
  const targetSize = clamp(
    Number.parseInt(process.env.WATERMARK_SIZE ?? '80', 10) || 80,
    32,
    256,
  );

  // Write temp next to the target so rename stays on the same volume
  // (Windows os.tmpdir() is often on another drive → EXDEV on rename).
  const tmpPath = path.join(
    path.dirname(filePath),
    `.ciaonest-wm-${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(filePath) || '.jpg'}`,
  );

  try {
    const meta = await sharp(filePath).rotate().metadata();
    const width = meta.width ?? 0;
    const height = meta.height ?? 0;
    if (width < 64 || height < 64) return false;

    const logoOverlay = await buildLogoOverlay(logoPath, targetSize, opacity);


    const pipeline = sharp(filePath)
      .rotate()
      .composite([
        {
          input: logoOverlay,
          gravity: 'centre',
        },
      ]);

    await writePreservingFormat(pipeline, outputFormatFromPath(filePath), tmpPath);
    fs.renameSync(tmpPath, filePath);
    return true;
  } catch (error) {
    logger.warn('Failed to apply property image watermark', {
      filePath,
      error: error.message,
    });
    try {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    } catch {
      /* ignore cleanup errors */
    }
    return false;
  }
}

/**
 * Apply watermark to each multer image file under propertyDir.
 * @param {Array<{ filename: string }>} files
 * @param {string} propertyDir
 */
async function watermarkPropertyUploads(files, propertyDir) {
  if (!files?.length) return;
  await Promise.all(
    files.map((file) =>
      applyPropertyImageWatermark(path.join(propertyDir, file.filename)),
    ),
  );
}

module.exports = {
  applyPropertyImageWatermark,
  watermarkPropertyUploads,
  resolveWatermarkLogoPath,
};
