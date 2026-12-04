import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import blogsService from '@/lib/api/services/blogs.service';
import queryKeys from '@/lib/queryKeys';

/**
 * @param {{ category?: string }} [filters]
 */
export function useBlogsList(filters = {}) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(filters.category ?? '');

  const query = useQuery({
    queryKey: queryKeys.blogs.list({ status: 'ACTIVE' }),
    queryFn: async () => {
      const { items } = await blogsService.listBlogs({ status: 'ACTIVE', paginated: 'false' });
      return items ?? [];
    },
    staleTime: 60_000,
  });

  const allPosts = query.data ?? [];

  const featuredPosts = useMemo(
    () => allPosts.filter((p) => p.isFeatured),
    [allPosts],
  );

  const categoryStats = useMemo(() => {
    const counts = new Map();
    for (const post of allPosts) {
      const name = post.category?.trim();
      if (!name) continue;
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
    return [...counts.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [allPosts]);

  const categories = useMemo(
    () => categoryStats.map((c) => c.name),
    [categoryStats],
  );

  const posts = useMemo(() => {
    let items = allPosts;
    if (category) {
      items = items.filter((p) => (p.category ?? '') === category);
    }
    const term = search.trim().toLowerCase();
    if (term) {
      items = items.filter((p) => {
        const hay = `${p.title ?? ''} ${p.excerpt ?? ''} ${p.category ?? ''}`.toLowerCase();
        return hay.includes(term);
      });
    }
    return items;
  }, [allPosts, category, search]);

  return {
    posts,
    allPosts,
    featuredPosts,
    categoryStats,
    categories,
    search,
    setSearch,
    category,
    setCategory,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
  };
}

/**
 * @param {string} slug
 * @param {{ initialData?: object|null }} [options]
 */
export function useBlogBySlug(slug, options = {}) {
  return useQuery({
    queryKey: queryKeys.blogs.detail(slug),
    queryFn: () => blogsService.getBlogBySlug(slug),
    enabled: Boolean(slug),
    initialData: options.initialData ?? undefined,
    staleTime: 60_000,
  });
}
