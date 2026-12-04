import { useMutation, useQueryClient } from '@tanstack/react-query';
import authService from '../../api/services/auth.service.js';
import { mapAdminUser } from '../../lib/mappers/user.mapper.js';
import queryKeys from '../../lib/queryKeys.js';

export function useUpdateAdminProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => authService.updateMe(payload),
    onSuccess: (apiUser) => {
      queryClient.setQueryData(queryKeys.auth.me, mapAdminUser(apiUser));
    },
  });
}

export default useUpdateAdminProfile;
