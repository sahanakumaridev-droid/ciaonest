import { useQuery } from '@tanstack/react-query';
import studentsService from '@/lib/api/services/students.service';
import { mapStudentProfile } from '@/lib/mappers/student.mapper';
import { hasSession } from '@/lib/api/auth.storage';
import queryKeys from '@/lib/queryKeys';

/**
 * @param {{ enabled?: boolean }} [options]
 */
export function useStudentProfile({ enabled = true } = {}) {
  return useQuery({
    queryKey: queryKeys.students.me,
    queryFn: async () => {
      const raw = await studentsService.getMyProfile();
      return mapStudentProfile(raw);
    },
    enabled: enabled && hasSession(),
    staleTime: 60 * 1000,
  });
}

export default useStudentProfile;
