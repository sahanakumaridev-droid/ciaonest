import { useQuery } from '@tanstack/react-query';
import studentsService from '../../api/services/students.service.js';
import { mapStudentRow, mapStudentDetail } from '../../lib/mappers/student.mapper.js';
import { hasSession } from '../../api/auth.storage.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * @param {object} [apiFilters]
 */
export function useStudentsList(apiFilters = {}) {
  return useQuery({
    queryKey: queryKeys.students.list(apiFilters),
    queryFn: async () => {
      const { items } = await studentsService.listStudents(apiFilters);
      return items.map(mapStudentRow).filter(Boolean);
    },
    enabled: hasSession(),
    staleTime: 30 * 1000,
  });
}

/**
 * @param {number|string|null|undefined} userId
 * @param {{ enabled?: boolean }} [options]
 */
export function useStudentDetail(userId, options = {}) {
  return useQuery({
    queryKey: queryKeys.students.detail(userId),
    queryFn: async () => {
      const profile = await studentsService.getStudent(userId);
      return mapStudentDetail(profile);
    },
    enabled: (options.enabled ?? true) && Boolean(userId) && hasSession(),
  });
}

export default useStudentsList;
