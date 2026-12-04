import { useMutation, useQueryClient } from '@tanstack/react-query';
import complaintsService from '../../api/services/complaints.service.js';
import { mapComplaintDetail } from '../../lib/mappers/complaint.mapper.js';
import queryKeys from '../../lib/queryKeys.js';

export function useUpdateComplaint() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...payload }) => {
      const complaint = await complaintsService.updateComplaint(id, payload);
      return mapComplaintDetail(complaint);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.complaints.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard });
      if (data?.id) {
        queryClient.setQueryData(queryKeys.complaints.detail(data.id), data);
      }
    },
  });
}

export function useAddComplaintResponse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, body, isInternal }) => {
      const complaint = await complaintsService.addComplaintResponse(id, { body, isInternal });
      return mapComplaintDetail(complaint);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.complaints.all });
      if (data?.id) {
        queryClient.setQueryData(queryKeys.complaints.detail(data.id), data);
      }
    },
  });
}
