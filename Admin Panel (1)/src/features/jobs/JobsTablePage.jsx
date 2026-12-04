import { useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { PageShell } from '../../components/ui/PageShell';
import TablePageSkeleton from '../../components/ui/TablePageSkeleton';
import { DataTable } from '../../components/ui/DataTable';
import { useTableState } from '../../hooks/useTableState';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import jobsService from '../../api/services/jobs.service.js';
import { mapJobRow } from '../../lib/mappers/job.mapper.js';
import queryKeys from '../../lib/queryKeys.js';
import { useUpdateJob } from '../../hooks/mutations/useJobMutations';
import ErrorTraits from '../../lib/traits/error.traits';
import { useTableExport } from '../../hooks/useTableExport';
import { buildJobColumns, buildJobFilters } from './_jobsData.jsx';
import { useCityFilterOptions } from '../../hooks/useCityFilterOptions';
import { useConfirmAction } from '../../hooks/useConfirmAction';

/**
 * @param {{
 *   title: string,
 *   description: string,
 *   apiStatus?: string,
 *   showCreate?: boolean,
 *   emptyMessage?: string,
 * }} props
 */
export default function JobsTablePage({
  title,
  description,
  apiStatus,
  showCreate = true,
  emptyMessage = 'No jobs found.',
}) {
  const navigate = useNavigate();
  const { cityOptions } = useCityFilterOptions({ includeRemote: true });
  const jobFilters = useMemo(() => buildJobFilters(cityOptions), [cityOptions]);
  const { confirm, ConfirmDialogHost } = useConfirmAction();
  const apiFilters = useMemo(() => {
    const f = {};
    if (apiStatus) f.status = apiStatus;
    return f;
  }, [apiStatus]);

  const paginated = usePaginatedList({
    queryKey: queryKeys.jobs.list({ ...apiFilters, mode: 'paginated' }),
    fetchPage: async ({ page, limit }) => {
      const { items, meta } = await jobsService.listJobs({
        ...apiFilters,
        page,
        limit,
        paginated: 'true',
      });
      return { items: items.map(mapJobRow).filter(Boolean), meta };
    },
  });

  const jobs = paginated.items;
  const isLoading = paginated.isLoading;
  const isError = paginated.isError;
  const error = paginated.error;
  const updateMutation = useUpdateJob();

  const { search, setSearch, filters, setFilter, resetFilters, filtered } = useTableState(
    jobs,
    ['title', 'company', 'university', 'city'],
    { status: 'status', type: 'type', city: 'city' },
  );

  const handleClose = useCallback(
    async (row) => {
      const ok = await confirm({
        title: 'Close job?',
        description: `"${row.title}" will no longer accept applications.`,
        confirmLabel: 'Close job',
        variant: 'danger',
      });
      if (!ok) return;
      try {
        await updateMutation.mutateAsync({ id: row.id, status: 'CLOSED' });
        toast.success('Job closed');
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [updateMutation, confirm],
  );

  const columns = useMemo(
    () =>
      buildJobColumns({
        onEdit: (row) => navigate(`/jobs/${row.id}/edit`),
        onApplications: (row) => navigate(`/jobs/applications?jobId=${row.id}`),
        onClose: handleClose,
      }),
    [navigate, handleClose],
  );

  const handleExport = useTableExport(columns, filtered, 'jobs');

  if (isLoading) return <TablePageSkeleton />;

  if (isError) {
    return (
      <div className="text-center py-16 text-destructive text-sm font-semibold">
        {error?.message ?? 'Failed to load jobs'}
      </div>
    );
  }

  return (
    <PageShell
      title={title}
      description={description}
      addLabel={showCreate ? 'Create Job' : undefined}
      onAdd={showCreate ? () => navigate('/jobs/create') : undefined}
      searchValue={search}
      onSearch={setSearch}
      searchPlaceholder="Search jobs…"
      filters={jobFilters}
      filterValues={filters}
      onFilterChange={setFilter}
      onFilterReset={resetFilters}
      onExport={handleExport}
    >
      <DataTable
        columns={columns}
        data={filtered}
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
