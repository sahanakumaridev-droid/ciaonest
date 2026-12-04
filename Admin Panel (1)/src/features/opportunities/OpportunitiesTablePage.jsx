import { useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { PageShell } from '../../components/ui/PageShell';
import TablePageSkeleton from '../../components/ui/TablePageSkeleton';
import { DataTable } from '../../components/ui/DataTable';
import { useTableState } from '../../hooks/useTableState';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import opportunitiesService from '../../api/services/opportunities.service.js';
import { mapOpportunityRow } from '../../lib/mappers/opportunity.mapper.js';
import queryKeys from '../../lib/queryKeys.js';
import { useUpdateOpportunity } from '../../hooks/mutations/useOpportunityMutations';
import ErrorTraits from '../../lib/traits/error.traits';
import { useTableExport } from '../../hooks/useTableExport';
import { buildOpportunityColumns, buildOpportunityFilters } from './_opportunitiesData.jsx';
import { useCityFilterOptions } from '../../hooks/useCityFilterOptions';
import { useConfirmAction } from '../../hooks/useConfirmAction';
import { UI_TO_OPPORTUNITY_CATEGORY } from '../../lib/mappers/opportunity.mapper.js';

/**
 * @param {{
 *   title: string,
 *   description: string,
 *   apiStatus?: string,
 *   showCreate?: boolean,
 *   emptyMessage?: string,
 * }} props
 */
export default function OpportunitiesTablePage({
  title,
  description,
  apiStatus,
  showCreate = true,
  emptyMessage = 'No opportunities found.',
}) {
  const navigate = useNavigate();
  const { cityOptions } = useCityFilterOptions({ includeRemote: true });
  const oppFilters = useMemo(() => buildOpportunityFilters(cityOptions), [cityOptions]);
  const { confirm, ConfirmDialogHost } = useConfirmAction();
  const apiFilters = useMemo(() => {
    const f = {};
    if (apiStatus) f.status = apiStatus;
    return f;
  }, [apiStatus]);

  const paginated = usePaginatedList({
    queryKey: queryKeys.opportunities.list({ ...apiFilters, mode: 'paginated' }),
    fetchPage: async ({ page, limit }) => {
      const { items, meta } = await opportunitiesService.listOpportunities({
        ...apiFilters,
        page,
        limit,
        paginated: 'true',
      });
      return { items: items.map(mapOpportunityRow).filter(Boolean), meta };
    },
  });

  const updateMutation = useUpdateOpportunity();

  const { search, setSearch, filters, setFilter, resetFilters, filtered } = useTableState(
    paginated.items,
    ['title', 'summary', 'provider', 'university', 'city', 'category'],
    { status: 'status', category: 'category', city: 'city' },
  );

  const localFiltered = useMemo(() => {
    if (!filters.category) return filtered;
    const apiCategory = UI_TO_OPPORTUNITY_CATEGORY[filters.category];
    if (!apiCategory) return filtered;
    return filtered.filter((r) => r.categoryRaw === apiCategory);
  }, [filtered, filters.category]);

  const handleArchive = useCallback(
    async (row) => {
      const ok = await confirm({
        title: 'Archive opportunity?',
        description: `"${row.title}" will be hidden from students.`,
        confirmLabel: 'Archive',
        variant: 'danger',
      });
      if (!ok) return;
      try {
        await updateMutation.mutateAsync({ id: row.id, payload: { status: 'ARCHIVED' } });
        toast.success('Opportunity archived');
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [updateMutation, confirm],
  );

  const columns = useMemo(
    () =>
      buildOpportunityColumns({
        onEdit: (row) => navigate(`/opportunities/${row.id}/edit`),
        onArchive: handleArchive,
      }),
    [navigate, handleArchive],
  );

  const handleExport = useTableExport(columns, localFiltered, 'opportunities');

  if (paginated.isLoading) return <TablePageSkeleton />;

  if (paginated.isError) {
    return (
      <div className="text-center py-16 text-destructive text-sm font-semibold">
        {paginated.error?.message ?? 'Failed to load opportunities'}
      </div>
    );
  }

  return (
    <PageShell
      title={title}
      description={description}
      addLabel={showCreate ? 'Create opportunity' : undefined}
      onAdd={showCreate ? () => navigate('/opportunities/create') : undefined}
      searchValue={search}
      onSearch={setSearch}
      searchPlaceholder="Search opportunities…"
      filters={oppFilters}
      filterValues={filters}
      onFilterChange={setFilter}
      onFilterReset={resetFilters}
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
