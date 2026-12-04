/**
 * TanStack Query mutations for property listings.
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import propertiesService from '../../api/services/properties.service.js';
import { mapPropertyDetail } from '../../lib/mappers/property.mapper.js';
import queryKeys from '../../lib/queryKeys.js';

function invalidateProperties(queryClient) {
  queryClient.invalidateQueries({ queryKey: queryKeys.properties.all });
  queryClient.invalidateQueries({ queryKey: queryKeys.landlords.navBadges });
  queryClient.invalidateQueries({ queryKey: queryKeys.landlords.dashboard });
}

export function useCreateProperty() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => propertiesService.create(payload),
    onSuccess: () => invalidateProperties(queryClient),
  });
}

export function useUpdateProperty() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }) => propertiesService.update(id, payload),
    onSuccess: (_result, { id }) => {
      invalidateProperties(queryClient);
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.detail(id) });
    },
  });
}

export function useSubmitProperty() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => propertiesService.submit(id),
    onSuccess: () => invalidateProperties(queryClient),
  });
}

export function useArchiveProperty() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => propertiesService.archive(id),
    onSuccess: () => invalidateProperties(queryClient),
  });
}

export function useDeleteProperty() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => propertiesService.remove(id),
    onSuccess: () => invalidateProperties(queryClient),
  });
}

export function useUploadPropertyMedia() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, files }) => propertiesService.uploadMedia(id, files),
    onSuccess: (result, { id }) => {
      queryClient.setQueryData(queryKeys.properties.detail(id), mapPropertyDetail(result));
      invalidateProperties(queryClient);
    },
  });
}

export function useUploadPropertyVideo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, files }) => propertiesService.uploadVideo(id, files),
    onSuccess: (result, { id }) => {
      queryClient.setQueryData(queryKeys.properties.detail(id), mapPropertyDetail(result));
      invalidateProperties(queryClient);
    },
  });
}

export function useReorderPropertyMedia() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, mediaIds, type = 'IMAGE' }) => propertiesService.reorderMedia(id, mediaIds, type),
    onSuccess: (result, { id }) => {
      queryClient.setQueryData(queryKeys.properties.detail(id), mapPropertyDetail(result));
      invalidateProperties(queryClient);
    },
  });
}

export function useDeletePropertyMedia() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, mediaId }) => propertiesService.deleteMedia(id, mediaId),
    onSuccess: (_result, { id }) => {
      invalidateProperties(queryClient);
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.detail(id) });
    },
  });
}

export function useUpdateVacancy() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }) => propertiesService.update(id, payload),
    onSuccess: (_result, { id }) => {
      invalidateProperties(queryClient);
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.landlords.navBadges });
    },
  });
}
