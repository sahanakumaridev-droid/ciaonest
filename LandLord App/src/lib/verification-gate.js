const VERIFIED_ONLY_PATHS = [
  '/listings/create',
];

/**
 * @param {string} path
 */
export function isVerifiedOnlyPath(path) {
  if (VERIFIED_ONLY_PATHS.some((p) => path === p || path.startsWith(`${p}/`))) {
    return true;
  }
  return /^\/listings\/[^/]+\/edit$/.test(path);
}
