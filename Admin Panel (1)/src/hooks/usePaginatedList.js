import { useState, useMemo } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { hasSession } from '../api/auth.storage.js';

const DEFAULT_LIMIT = 25;

/**
 * Server-driven paginated list query.
 *
 * @param {{
 *   queryKey: unknown[],
 *   fetchPage: (params: { page: number, limit: number }) => Promise<{ items: unknown[], meta?: object }>,
 *   enabled?: boolean,
 *   initialLimit?: number,
 * }} config
 */
export function usePaginatedList({
  queryKey,
  fetchPage,
  enabled = true,
  initialLimit = DEFAULT_LIMIT,
}) {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(initialLimit);

  const query = useQuery({
    queryKey: [...queryKey, page, limit],
    queryFn: () => fetchPage({ page, limit }),
    enabled: enabled && hasSession(),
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
      setLimit: (l) => {
        setLimit(l);
        setPage(1);
      },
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
