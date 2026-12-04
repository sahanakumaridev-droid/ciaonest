import { useMutation, useQueryClient } from '@tanstack/react-query';
import blogsService from '../../api/services/blogs.service.js';
import queryKeys from '../../lib/queryKeys.js';

export function useCreateBlog() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ payload, files }) => blogsService.createBlog(payload, files),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.blogs.all });
    },
  });
}

export function useUpdateBlog() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload, files }) => blogsService.updateBlog(id, payload, files),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.blogs.all });
    },
  });
}
