import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { PageShell } from '../../components/ui/PageShell';
import TablePageSkeleton from '../../components/ui/TablePageSkeleton';
import { DataTable } from '../../components/ui/DataTable';
import { useTableState } from '../../hooks/useTableState';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import blogsService from '../../api/services/blogs.service.js';
import { mapBlogRow } from '../../lib/mappers/blog.mapper.js';
import queryKeys from '../../lib/queryKeys.js';
import { useUpdateBlog } from '../../hooks/mutations/useBlogMutations';
import ErrorTraits from '../../lib/traits/error.traits';
import { useTableExport } from '../../hooks/useTableExport';
import { buildBlogColumns, buildBlogFilters } from './_blogsData.jsx';
import { useConfirmAction } from '../../hooks/useConfirmAction';

/**
 * @param {{
 *   title: string,
 *   description: string,
 *   apiStatus?: string,
 *   apiFeatured?: boolean,
 *   showCreate?: boolean,
 *   emptyMessage?: string,
 * }} props
 */
export default function BlogsTablePage({
  title,
  description,
  apiStatus,
  apiFeatured,
  showCreate = true,
  emptyMessage = 'No blog posts found.',
}) {
  const navigate = useNavigate();
  const blogFilters = useMemo(() => buildBlogFilters(), []);
  const { confirm, ConfirmDialogHost } = useConfirmAction();
  const [featuredFilter, setFeaturedFilter] = useState('');
  const apiFilters = useMemo(() => {
    const f = {};
    if (apiStatus) f.status = apiStatus;
    if (apiFeatured === true) f.featured = 'true';
    return f;
  }, [apiStatus, apiFeatured]);

  const paginated = usePaginatedList({
    queryKey: queryKeys.blogs.list({ ...apiFilters, mode: 'paginated' }),
    fetchPage: async ({ page, limit }) => {
      const { items, meta } = await blogsService.listBlogs({
        ...apiFilters,
        page,
        limit,
        paginated: 'true',
      });
      return { items: items.map(mapBlogRow).filter(Boolean), meta };
    },
  });

  const updateMutation = useUpdateBlog();

  const { search, setSearch, filters, setFilter, resetFilters, filtered } = useTableState(
    paginated.items,
    ['title', 'excerpt', 'category', 'slug'],
    { status: 'status', category: 'category' },
  );

  const handleFilterChange = useCallback(
    (key, value) => {
      if (key === 'featured') {
        setFeaturedFilter(value ?? '');
        return;
      }
      setFilter(key, value);
    },
    [setFilter],
  );

  const handleFilterReset = useCallback(() => {
    resetFilters();
    setFeaturedFilter('');
  }, [resetFilters]);

  const localFiltered = useMemo(() => {
    if (featuredFilter === 'yes') return filtered.filter((r) => r.isFeatured);
    if (featuredFilter === 'no') return filtered.filter((r) => !r.isFeatured);
    return filtered;
  }, [filtered, featuredFilter]);

  const handleArchive = useCallback(
    async (row) => {
      const ok = await confirm({
        title: 'Archive blog post?',
        description: `"${row.title}" will be hidden from the public blog.`,
        confirmLabel: 'Archive',
        variant: 'danger',
      });
      if (!ok) return;
      try {
        await updateMutation.mutateAsync({ id: row.id, payload: { status: 'ARCHIVED' } });
        toast.success('Blog post archived');
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [updateMutation, confirm],
  );

  const handleToggleFeatured = useCallback(
    async (row) => {
      try {
        await updateMutation.mutateAsync({
          id: row.id,
          payload: { isFeatured: !row.isFeatured },
        });
        toast.success(row.isFeatured ? 'Removed from featured' : 'Marked as featured');
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [updateMutation],
  );

  const columns = useMemo(
    () =>
      buildBlogColumns({
        onEdit: (row) => navigate(`/blogs/${row.id}/edit`),
        onArchive: handleArchive,
        onToggleFeatured: handleToggleFeatured,
      }),
    [navigate, handleArchive, handleToggleFeatured],
  );

  const handleExport = useTableExport(columns, localFiltered, 'blogs');

  if (paginated.isLoading) return <TablePageSkeleton />;

  if (paginated.isError) {
    return (
      <div className="text-center py-16 text-destructive text-sm font-semibold">
        {paginated.error?.message ?? 'Failed to load blogs'}
      </div>
    );
  }

  return (
    <PageShell
      title={title}
      description={description}
      addLabel={showCreate ? 'Create post' : undefined}
      onAdd={showCreate ? () => navigate('/blogs/create') : undefined}
      searchValue={search}
      onSearch={setSearch}
      searchPlaceholder="Search blog posts…"
      filters={blogFilters}
      filterValues={{ ...filters, featured: featuredFilter }}
      onFilterChange={handleFilterChange}
      onFilterReset={handleFilterReset}
      onExport={handleExport}
    >
      <DataTable
        columns={columns}
        data={localFiltered}
        rowKey="id"
        emptyMessage={emptyMessage}
        pagination={{
          mode: 'server',
          page: paginated.pagination.page,
          pageSize: paginated.pagination.limit,
          total: paginated.pagination.total,
          totalPages: paginated.pagination.totalPages,
          onPageChange: paginated.pagination.setPage,
          onPageSizeChange: paginated.pagination.setLimit,
        }}
      />
      {ConfirmDialogHost}
    </PageShell>
  );
}
