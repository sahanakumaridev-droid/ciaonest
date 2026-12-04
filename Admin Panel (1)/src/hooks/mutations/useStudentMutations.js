import { useMutation, useQueryClient } from '@tanstack/react-query';
import studentsService from '../../api/services/students.service.js';
import { mapStudentDetail } from '../../lib/mappers/student.mapper.js';
import queryKeys from '../../lib/queryKeys.js';

export function useUpdateStudentStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, status }) => {
      const profile = await studentsService.updateStudentStatus(userId, status);
      return mapStudentDetail(profile);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.students.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard });
      if (data?.id) {
        queryClient.setQueryData(queryKeys.students.detail(data.id), data);
      }
    },
  });
}

export default useUpdateStudentStatus;
