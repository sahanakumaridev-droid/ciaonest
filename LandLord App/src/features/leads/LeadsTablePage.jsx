import { useMemo } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import { PageShell } from '../../components/ui/PageShell';
import { DataTable } from '../../components/ui/DataTable';
import { useTableState } from '../../hooks/useTableState';
import { useTableExport } from '../../hooks/useTableExport';
import { useLeadsList } from '../../hooks/queries/useLeads';
import { LEAD_COLUMNS, LEAD_FILTERS } from './_leadsData.jsx';

/**
 * @param {object} props
 * @param {string} props.title
 * @param {string} props.description
 * @param {string} [props.statusFilter] - API status: NEW, CONTACTED, CLOSED
 * @param {string} [props.emptyMessage]
 * @param {boolean} [props.lockStatusFilter]
 */
export default function LeadsTablePage({
  title,
  description,
  statusFilter,
  emptyMessage = 'No engagement matches your search.',
  lockStatusFilter = false,
}) {
  const apiFilters = useMemo(() => {
    const f = { paginated: 'false' };
    if (statusFilter) f.status = statusFilter;
    return f;
  }, [statusFilter]);

  const { data: leads = [], isLoading, isError, error } = useLeadsList(apiFilters);

  const { search, setSearch, filters, setFilter, resetFilters, filtered } =
    useTableState(leads, ['student', 'property', 'channel'], { status: 'status', channel: 'channel' });

  const displayFilters = lockStatusFilter
    ? LEAD_FILTERS.filter((f) => f.key !== 'status')
    : LEAD_FILTERS;

  const filterValues = lockStatusFilter && statusFilter
    ? { ...filters, status: statusFilter.toLowerCase() }
    : filters;

  const handleExport = useTableExport(LEAD_COLUMNS, filtered, 'leads');

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24 text-[var(--muted-foreground)]">
        <Loader2 className="w-7 h-7 animate-spin" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-2 text-destructive">
        <AlertCircle className="w-8 h-8" />
        <p className="text-sm font-semibold">{error?.message ?? 'Failed to load engagement'}</p>
      </div>
    );
  }

  return (
    <PageShell
      title={title}
      description={description}
      searchValue={search}
      onSearch={setSearch}
      searchPlaceholder="Search by student or property…"
      filters={displayFilters}
      filterValues={filterValues}
      onFilterChange={setFilter}
      onFilterReset={resetFilters}
      onExport={handleExport}
    >
      <DataTable columns={LEAD_COLUMNS} data={filtered} rowKey="id" emptyMessage={emptyMessage} />
    </PageShell>
  );
}
