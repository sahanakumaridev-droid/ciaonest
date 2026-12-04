import { useMutation, useQueryClient } from '@tanstack/react-query';
import propertiesService from '../../api/services/properties.service.js';
import { mapPropertyDetail } from '../../lib/mappers/property.mapper.js';
import queryKeys from '../../lib/queryKeys.js';

export function useApproveProperty() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id) => {
      const property = await propertiesService.approveProperty(id);
      return mapPropertyDetail(property);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard });
    },
  });
}

export function useRejectProperty() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, rejectionReason }) => {
      const property = await propertiesService.rejectProperty(id, rejectionReason);
      return mapPropertyDetail(property);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard });
    },
  });
}

export function useDismissPropertyReport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id) => {
      const property = await propertiesService.dismissPropertyReport(id);
      return mapPropertyDetail(property);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard });
    },
  });
}

export function useSetPropertyFeatured() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, isFeatured }) => {
      const property = await propertiesService.setPropertyFeatured(id, isFeatured);
      return mapPropertyDetail(property);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.all });
      if (data?.id) {
        queryClient.setQueryData(queryKeys.properties.detail(data.id), data);
      }
    },
  });
}

export function useArchiveProperty() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id) => {
      const property = await propertiesService.archiveProperty(id);
      return mapPropertyDetail(property);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard });
    },
  });
}

export function useVerifyPropertyReport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, studentId }) => {
      const property = await propertiesService.verifyPropertyReport(id, studentId);
      return mapPropertyDetail(property);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.reportQueue });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard });
      if (data?.id) {
        queryClient.setQueryData(queryKeys.properties.detail(data.id), data);
      }
    },
  });
}

export function useDismissPendingPropertyReport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, studentId }) => {
      const property = await propertiesService.dismissPendingPropertyReport(id, studentId);
      return mapPropertyDetail(property);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.reportQueue });
      if (data?.id) {
        queryClient.setQueryData(queryKeys.properties.detail(data.id), data);
      }
    },
  });
}

export function useDeleteProperty() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => propertiesService.deleteProperty(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard });
    },
  });
}
