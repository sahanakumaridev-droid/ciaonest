import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import seoPagesService from '../../api/services/seoPages.service.js';
import queryKeys from '../../lib/queryKeys.js';
import ErrorTraits from '../../lib/traits/error.traits.js';

export function useCreateSeoPage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => seoPagesService.createSeoPage(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.seoPages.all });
      toast.success('SEO entry created');
    },
    onError: (err) => toast.error(ErrorTraits.normalize(err).message),
  });
}

export function useUpdateSeoPage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }) => seoPagesService.updateSeoPage(id, payload),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.seoPages.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.seoPages.detail(id) });
      toast.success('SEO entry saved');
    },
    onError: (err) => toast.error(ErrorTraits.normalize(err).message),
  });
}

export function useDeleteSeoPage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => seoPagesService.deleteSeoPage(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.seoPages.all });
      toast.success('SEO entry deleted');
    },
    onError: (err) => toast.error(ErrorTraits.normalize(err).message),
  });
}

export function useToggleSeoPageActive() {
  const update = useUpdateSeoPage();
  return useMutation({
    mutationFn: ({ id, isActive }) => update.mutateAsync({ id, payload: { isActive } }),
  });
}
