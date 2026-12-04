'use strict';

/**
 * @param {string} text
 * @returns {string}
 */
function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * @param {string} base
 * @param {number} [suffix]
 */
function slugWithSuffix(base, suffix) {
  return suffix ? `${base}-${suffix}` : base;
}

module.exports = { slugify, slugWithSuffix };
