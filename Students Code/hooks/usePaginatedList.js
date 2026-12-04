import { useState, useMemo } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { hasSession } from '@/lib/api/auth.storage';

const DEFAULT_LIMIT = 20;

/**
 * Server-driven paginated list query (admin contract).
 *
 * @param {{
 *   queryKey: unknown[],
 *   fetchPage: (params: { page: number, limit: number }) => Promise<{ items: unknown[], meta?: object }>,
 *   enabled?: boolean,
 *   requireAuth?: boolean,
 *   initialLimit?: number,
 * }} config
 */
export function usePaginatedList({
  queryKey,
  fetchPage,
  enabled = true,
  requireAuth = true,
  initialLimit = DEFAULT_LIMIT,
}) {
  const [page, setPage] = useState(1);
  const [limit] = useState(initialLimit);

  const query = useQuery({
    queryKey: [...queryKey, page, limit],
    queryFn: () => fetchPage({ page, limit }),
    enabled: enabled && (requireAuth ? hasSession() : true),
    placeholderData: keepPreviousData,
    staleTime: 30 * 1000,
  });

  const meta = query.data?.meta ?? {};
  const total = meta.total ?? query.data?.items?.length ?? 0;
  const totalPages = meta.totalPages ?? Math.max(1, Math.ceil(total / limit));

  const pagination = useMemo(
    () => ({
      page,
      limit,
      total,
      totalPages,
      setPage: (p) => setPage(Math.max(1, Math.min(p, totalPages || 1))),
    }),
    [page, limit, total, totalPages],
  );

  return {
    items: query.data?.items ?? [],
    meta,
    pagination,
    ...query,
  };
}

export default usePaginatedList;
