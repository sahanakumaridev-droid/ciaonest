import { DEFAULT_FILTERS } from './filterProperties';
import { BUDGET_MIN, BUDGET_MAX } from './searchConstants';

/**
 * @param {object} result
 */
export function hasStructuredAiFilters(result) {
  return Boolean(
    result?.universityId
    || result?.university?.trim()
    || result?.city?.trim()
    || result?.area?.trim()
    || result?.roomType
    || result?.gender
    || result?.minRent != null
    || result?.maxRent != null
    || (result?.facilities?.length > 0)
    || result?.verifiedOnly,
  );
}

/**
 * Drop vague location phrases when structured filters already target a university/area.
 *
 * @param {string} keyword
 */
export function isGenericAiKeyword(keyword) {
  const k = keyword.trim().toLowerCase();
  if (!k) return true;

  return (
    /^(near|close to|around)\s+(the\s+)?(campus|university|uni|college|hostel|dorm)(\s+area)?$/i.test(k)
    || k === 'near campus'
    || k === 'near university'
    || k === 'on campus'
    || k === 'close to campus'
  );
}

/**
 * @param {object} result
 * @param {string} fallbackPrompt
 */
export function resolveAiKeyword(result, fallbackPrompt = '') {
  const raw = result?.fallback
    ? (fallbackPrompt.trim() || result?.keyword?.trim() || '')
    : (result?.keyword?.trim() || '');
  if (!raw) return '';

  if (!result?.fallback && hasStructuredAiFilters(result) && isGenericAiKeyword(raw)) {
    return '';
  }

  return raw;
}

/**
 * Map AI parse API response to properties page filter state.
 *
 * @param {object} result
 * @param {string} [fallbackPrompt]
 */
export function aiParseResultToFilters(result, fallbackPrompt = '') {
  const filters = { ...DEFAULT_FILTERS, budget: [...DEFAULT_FILTERS.budget] };

  const keyword = resolveAiKeyword(result, fallbackPrompt);
  if (keyword) filters.keyword = keyword;

  if (result?.universityId) {
    filters.universityId = String(result.universityId);
  } else if (result?.university?.trim()) {
    filters.university = result.university.trim();
  }

  if (result?.city?.trim()) filters.city = result.city.trim();
  if (result?.area?.trim()) filters.area = result.area.trim();

  if (result?.minRent != null || result?.maxRent != null) {
    filters.budget = [
      result.minRent ?? BUDGET_MIN,
      result.maxRent ?? BUDGET_MAX,
    ];
  }

  if (result?.roomType) filters.roomType = result.roomType;
  if (result?.gender) filters.gender = result.gender;
  if (result?.verifiedOnly) filters.verifiedOnly = true;
  if (result?.facilities?.length) filters.facilities = result.facilities;

  filters.sort = 'recommended';

  return filters;
}
