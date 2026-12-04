'use strict';

const fs = require('node:fs');
const path = require('node:path');

/** Nodemailer inline attachment id — referenced as src="cid:…" in HTML. */
const EMAIL_LOGO_CID = 'ciaonest-logo@ciaonest';

function resolveLogoFilePath() {
  const custom = process.env.EMAIL_LOGO_PATH?.trim();
  if (custom) return custom;

  const bundledPng = path.join(__dirname, 'assets/icon.png');
  if (fs.existsSync(bundledPng)) return bundledPng;

  const studentPublic = path.resolve(__dirname, '../../../student/public/icon.png');
  if (fs.existsSync(studentPublic)) return studentPublic;

  // Legacy fallbacks
  const bundledJpg = path.join(__dirname, 'assets/favicon.jpg');
  if (fs.existsSync(bundledJpg)) return bundledJpg;

  throw new Error(
    'Email logo file not found. Add backend/src/emails/assets/icon.png or set EMAIL_LOGO_PATH.',
  );
}

function logoMimeAndFilename(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.png') return { filename: 'icon.png', contentType: 'image/png', dataUriType: 'image/png' };
  return { filename: 'favicon.jpg', contentType: 'image/jpeg', dataUriType: 'image/jpeg' };
}

/** Public URL override (optional). When unset, emails embed the logo via CID. */
function getEmailLogoSrc() {
  const custom = process.env.EMAIL_LOGO_URL?.trim();
  if (custom) return custom;
  return `cid:${EMAIL_LOGO_CID}`;
}

/** Inline attachment for Nodemailer — required when using CID src. */
function getEmailLogoAttachment() {
  const filePath = resolveLogoFilePath();
  const { filename, contentType } = logoMimeAndFilename(filePath);
  return {
    filename,
    path: filePath,
    cid: EMAIL_LOGO_CID,
    contentType,
  };
}

/** Base64 data URI for local HTML previews in a browser (not for SMTP). */
function getEmailLogoDataUri() {
  const filePath = resolveLogoFilePath();
  const { dataUriType } = logoMimeAndFilename(filePath);
  const buffer = fs.readFileSync(filePath);
  return `data:${dataUriType};base64,${buffer.toString('base64')}`;
}

/** Whether outgoing mail should attach the bundled logo. */
function shouldAttachEmailLogo(html) {
  if (process.env.EMAIL_LOGO_URL?.trim()) return false;
  return html.includes(`cid:${EMAIL_LOGO_CID}`);
}

module.exports = {
  EMAIL_LOGO_CID,
  getEmailLogoSrc,
  getEmailLogoAttachment,
  getEmailLogoDataUri,
  shouldAttachEmailLogo,
  resolveLogoFilePath,
};
