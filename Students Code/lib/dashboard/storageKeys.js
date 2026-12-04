export const AUTH_STORAGE_KEY = "ciaonest_auth";
export const STUDENT_DATA_PREFIX = "ciaonest_student_";

export function studentDataKey(userId, slice) {
  return `${STUDENT_DATA_PREFIX}${userId}_${slice}`;
}
