import { useMemo } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import { PageShell } from '../../components/ui/PageShell';
import { DataTable } from '../../components/ui/DataTable';
import { useTableState } from '../../hooks/useTableState';
import { useTableExport } from '../../hooks/useTableExport';
import { useBookingsList } from '../../hooks/queries/useBookings';
import { BOOKING_COLUMNS, BOOKING_FILTERS } from './_bookingsData.jsx';

/**
 * @param {object} props
 * @param {string} props.title
 * @param {string} props.description
 * @param {string} [props.statusFilter] - API status e.g. INQUIRY_SENT
 * @param {string} [props.emptyMessage]
 * @param {boolean} [props.lockStatusFilter]
 */
export default function BookingsTablePage({
  title,
  description,
  statusFilter,
  emptyMessage = 'No bookings match your search.',
  lockStatusFilter = false,
}) {
  const apiFilters = useMemo(() => {
    const f = { paginated: 'false' };
    if (statusFilter) f.status = statusFilter;
    return f;
  }, [statusFilter]);

  const { data: bookings = [], isLoading, isError, error } = useBookingsList(apiFilters);

  const { search, setSearch, filters, setFilter, resetFilters, filtered } =
    useTableState(bookings, ['student', 'property', 'statusLabel'], { status: 'status' });

  const displayFilters = lockStatusFilter
    ? BOOKING_FILTERS.filter((f) => f.key !== 'status')
    : BOOKING_FILTERS;

  const filterValues = lockStatusFilter && statusFilter
    ? { ...filters, status: statusFilter.toLowerCase().replace(/_/g, '-') }
    : filters;

  const handleExport = useTableExport(BOOKING_COLUMNS, filtered, 'bookings');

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
        <p className="text-sm font-semibold">{error?.message ?? 'Failed to load bookings'}</p>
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
      <DataTable columns={BOOKING_COLUMNS} data={filtered} rowKey="id" emptyMessage={emptyMessage} />
    </PageShell>
  );
}
