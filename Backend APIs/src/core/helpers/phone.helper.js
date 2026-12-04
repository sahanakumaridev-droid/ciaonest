'use strict';

/**
 * Pakistan-focused phone helpers for login lookup and storage.
 * Canonical form: +92XXXXXXXXXX (E.164 mobile).
 */

/**
 * @param {unknown} value
 * @returns {boolean}
 */
function looksLikeEmail(value) {
  return String(value ?? '').includes('@');
}

/**
 * Normalize a Pakistani mobile number to +92XXXXXXXXXX.
 * Returns null if the value cannot be normalized.
 *
 * @param {unknown} input
 * @returns {string|null}
 */
function normalizePhone(input) {
  if (input == null) return null;
  const raw = String(input).trim();
  if (!raw) return null;

  const digits = raw.replace(/\D/g, '');
  if (!digits) return null;

  let national = digits;
  if (digits.startsWith('92') && digits.length >= 12) {
    national = digits.slice(2);
  } else if (digits.startsWith('0') && digits.length >= 11) {
    national = digits.slice(1);
  }

  if (national.length > 10) {
    national = national.slice(-10);
  }

  // Pakistani mobiles are 10 digits starting with 3 (e.g. 3XXXXXXXXX)
  if (national.length !== 10 || !national.startsWith('3')) {
    return null;
  }

  return `+92${national}`;
}

/**
 * Phone strings to match against stored profile phones (handles legacy formats).
 *
 * @param {unknown} input
 * @returns {string[]}
 */
function phoneLookupVariants(input) {
  const trimmed = String(input ?? '').trim();
  if (!trimmed) return [];

  const variants = new Set([trimmed]);
  const digits = trimmed.replace(/\D/g, '');
  if (digits) variants.add(digits);

  const canonical = normalizePhone(input);
  if (canonical) {
    const national = canonical.slice(3);
    variants.add(canonical);
    variants.add(`92${national}`);
    variants.add(`0${national}`);
    variants.add(national);
  }

  return [...variants];
}

/**
 * @param {unknown} input
 * @returns {boolean}
 */
function isValidPhoneInput(input) {
  return normalizePhone(input) !== null;
}

/**
 * Prefer canonical +92…; fall back to trimmed raw for non-PK legacy values.
 *
 * @param {unknown} input
 * @returns {string|null}
 */
function sanitizePhoneForStorage(input) {
  if (input == null) return null;
  const trimmed = String(input).trim();
  if (!trimmed) return null;
  return normalizePhone(trimmed) ?? trimmed;
}

module.exports = {
  looksLikeEmail,
  normalizePhone,
  phoneLookupVariants,
  isValidPhoneInput,
  sanitizePhoneForStorage,
};
