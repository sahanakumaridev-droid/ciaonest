import { useMutation, useQueryClient } from '@tanstack/react-query';
import studentsService from '@/lib/api/services/students.service';
import referralsService from '@/lib/api/services/referrals.service';
import { mapStudentProfile } from '@/lib/mappers/student.mapper';
import queryKeys from '@/lib/queryKeys';

export function useUpdateStudentProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => studentsService.updateMyProfile(payload),
    onSuccess: (raw) => {
      const mapped = mapStudentProfile(raw);
      queryClient.setQueryData(queryKeys.students.me, mapped);
      queryClient.setQueryData(queryKeys.auth.me, mapped);
      queryClient.invalidateQueries({ queryKey: queryKeys.referrals.me });
    },
  });
}

export function useReferralInvite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => referralsService.inviteReferral(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.referrals.me });
    },
  });
}
