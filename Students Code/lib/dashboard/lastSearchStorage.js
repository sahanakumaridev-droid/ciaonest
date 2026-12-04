import { studentDataKey } from './storageKeys';
import { createInitialStudentData } from './initialStudentData';

/**
 * @param {{ university?: string, universityId?: string|number, area?: string, budgetMin?: number, budgetMax?: number }} search
 */
export function mergeLastSearch(search) {
  return {
    university: search.university ?? '',
    universityId: search.universityId != null ? String(search.universityId) : '',
    area: search.area ?? '',
    budgetMin: search.budgetMin ?? 10000,
    budgetMax: search.budgetMax ?? 30000,
  };
}

/**
 * Persist last search for a logged-in student (localStorage).
 *
 * @param {number|string} userId
 * @param {ReturnType<typeof mergeLastSearch>} lastSearch
 */
export function saveLastSearchForUser(userId, lastSearch) {
  try {
    const key = studentDataKey(userId, 'data');
    const raw = localStorage.getItem(key);
    const base = raw ? { ...createInitialStudentData(), ...JSON.parse(raw) } : createInitialStudentData();
    localStorage.setItem(key, JSON.stringify({ ...base, lastSearch }));
  } catch {
    /* ignore */
  }
}
