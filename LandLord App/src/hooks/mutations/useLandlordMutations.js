/**
 * TanStack Query mutations for landlord profile and verification documents.
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import landlordsService from '../../api/services/landlords.service.js';
import { mapLandlordProfile } from '../../lib/mappers/landlord.mapper.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * @param {{ onProfileUpdated?: () => void | Promise<void> }} [options]
 */
export function useUpdateLandlordProfile(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => landlordsService.updateMyProfile(payload),
    onSuccess: async (result) => {
      const mapped = mapLandlordProfile(result.data);
      queryClient.setQueryData(queryKeys.landlords.me, mapped);
      await options.onProfileUpdated?.();
    },
  });
}

/**
 * @param {{ onDocumentsUploaded?: () => void | Promise<void> }} [options]
 */
export function useUploadLandlordAvatar(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file) => landlordsService.uploadAvatar(file),
    onSuccess: async (result) => {
      const mapped = mapLandlordProfile(result.data);
      queryClient.setQueryData(queryKeys.landlords.me, mapped);
      await options.onAvatarUpdated?.();
    },
  });
}

export function useUploadVerificationDocuments(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (files) => landlordsService.uploadDocuments(files),
    onSuccess: async (result) => {
      const mapped = mapLandlordProfile(result.data);
      queryClient.setQueryData(queryKeys.landlords.me, mapped);
      await options.onDocumentsUploaded?.();
    },
  });
}
