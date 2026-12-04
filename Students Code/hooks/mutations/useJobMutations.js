import { useMutation, useQueryClient } from '@tanstack/react-query';
import jobsService from '@/lib/api/services/jobs.service';
import queryKeys from '@/lib/queryKeys';

export function useApplyToJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ jobId, coverNote, cv, applicantName, applicantEmail, applicantPhone }) =>
      jobsService.applyToJob(jobId, {
        coverNote: coverNote?.trim() || undefined,
        cv,
        applicantName: applicantName?.trim() || undefined,
        applicantEmail: applicantEmail?.trim() || undefined,
        applicantPhone: applicantPhone?.trim() || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.jobs.applications });
      queryClient.invalidateQueries({ queryKey: queryKeys.jobs.all });
    },
  });
}
