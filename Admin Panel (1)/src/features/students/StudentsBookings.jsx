import { useMemo } from 'react';
import { PageShell } from '../../components/ui/PageShell';
import { useTableExport } from '../../hooks/useTableExport';
import TablePageSkeleton from '../../components/ui/TablePageSkeleton';
import { DataTable } from '../../components/ui/DataTable';
import { useTableState } from '../../hooks/useTableState';
import { useBookingsList } from '../../hooks/queries/useBookings';
import { AvatarCell } from './_studentsData.jsx';

const STATUS_FILTERS = [
  { label: 'Inquiry sent', value: 'INQUIRY_SENT' },
  { label: 'Viewing scheduled', value: 'VIEWING_SCHEDULED' },
  { label: 'Viewing completed', value: 'VIEWING_COMPLETED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

const BOOKING_FILTERS = [
  {
    key: 'statusRaw',
    label: 'Status',
    type: 'select',
    options: STATUS_FILTERS,
  },
];

const COLUMNS = [
  {
    key: 'studentName',
    label: 'Student',
    sortable: true,
    width: 'w-[200px]',
    render: (_, row) => <AvatarCell name={row.studentName} email={row.studentEmail} />,
  },
  {
    key: 'propertyTitle',
    label: 'Listing',
    sortable: true,
    render: (v, row) => (
      <div className="min-w-0">
        <p className="text-xs font-bold text-[var(--foreground)] truncate">{v}</p>
        <p className="text-[10px] text-[var(--muted-foreground)]">
          {row.area ? `${row.area}, ` : ''}
          {row.city}
        </p>
      </div>
    ),
  },
  {
    key: 'landlordName',
    label: 'Landlord',
    sortable: true,
    width: 'w-[140px]',
    render: (v) => <span className="text-xs font-medium">{v}</span>,
  },
  {
    key: 'status',
    label: 'Status',
    sortable: true,
    width: 'w-[130px]',
    render: (v, row) => (
      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${row.statusCls}`}>
        {v}
      </span>
    ),
  },
  {
    key: 'scheduledAt',
    label: 'Scheduled',
    sortable: true,
    width: 'w-[140px]',
    render: (v) => <span className="text-xs text-[var(--muted-foreground)]">{v}</span>,
  },
  {
    key: 'submitted',
    label: 'Created',
    sortable: true,
    width: 'w-[110px]',
    render: (v) => <span className="text-xs text-[var(--muted-foreground)]">{v}</span>,
  },
];

export default function StudentsBookings() {
  const { data: bookings = [], isLoading, isError, error } = useBookingsList();

  const { search, setSearch, filters, setFilter, resetFilters, filtered } = useTableState(
    bookings,
    ['studentName', 'studentEmail', 'propertyTitle', 'landlordName', 'city', 'label'],
    { statusRaw: 'statusRaw' },
  );

  const openCount = useMemo(
    () => bookings.filter((b) => b.statusRaw !== 'CANCELLED' && b.statusRaw !== 'VIEWING_COMPLETED').length,
    [bookings],
  );

  const handleExport = useTableExport(COLUMNS, filtered, 'student-bookings');

  if (isLoading) return <TablePageSkeleton showAddButton={false} />;

  if (isError) {
    return (
      <div className="text-center py-16 text-destructive text-sm font-semibold">
        {error?.message ?? 'Failed to load bookings'}
      </div>
    );
  }

  return (
    <PageShell
      title="Viewings / Bookings"
      description={`Student viewing requests and inquiries across listings. ${openCount} open.`}
      searchValue={search}
      onSearch={setSearch}
      searchPlaceholder="Search student, listing, landlord…"
      filters={BOOKING_FILTERS}
      filterValues={filters}
      onFilterChange={setFilter}
      onFilterReset={resetFilters}
      onExport={handleExport}
    >
      <DataTable columns={COLUMNS} data={filtered} rowKey="id" emptyMessage="No bookings yet." />
    </PageShell>
  );
}
