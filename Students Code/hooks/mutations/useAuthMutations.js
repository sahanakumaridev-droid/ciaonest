import { useMutation } from '@tanstack/react-query';
import authService from '@/lib/api/services/auth.service';

export function useChangePassword() {
  return useMutation({
    mutationFn: ({ currentPassword, newPassword }) =>
      authService.changePassword({ currentPassword, newPassword }),
  });
}
