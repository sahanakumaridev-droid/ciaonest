import { useMutation, useQueryClient } from '@tanstack/react-query';
import landlordsService from '../../api/services/landlords.service.js';
import { mapLandlordDetail } from '../../lib/mappers/landlord.mapper.js';
import queryKeys from '../../lib/queryKeys.js';

export function useUpdateLandlordStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, status }) => {
      const profile = await landlordsService.updateLandlordStatus(userId, status);
      return mapLandlordDetail(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.landlords.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard });
    },
  });
}

export function useApproveLandlordVerification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userId) => {
      const profile = await landlordsService.approveVerification(userId);
      return mapLandlordDetail(profile);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.landlords.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard });
      if (data?.id) {
        queryClient.setQueryData(queryKeys.landlords.detail(data.id), data);
      }
    },
  });
}

export function useRejectLandlordVerification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, rejectionReason }) => {
      const profile = await landlordsService.rejectVerification(userId, rejectionReason);
      return mapLandlordDetail(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.landlords.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard });
    },
  });
}

export function useDeleteLandlord() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userId) => {
      await landlordsService.deleteLandlord(userId);
      return userId;
    },
    onSuccess: (userId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.landlords.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard });
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.all });
      if (userId) {
        queryClient.removeQueries({ queryKey: queryKeys.landlords.detail(userId) });
      }
    },
  });
}
