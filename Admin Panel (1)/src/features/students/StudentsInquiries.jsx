import { useMemo, useCallback } from 'react';
import { toast } from 'sonner';
import { PageShell } from '../../components/ui/PageShell';
import { useTableExport } from '../../hooks/useTableExport';
import TablePageSkeleton from '../../components/ui/TablePageSkeleton';
import { DataTable } from '../../components/ui/DataTable';
import { useTableState } from '../../hooks/useTableState';
import { useLeadsList } from '../../hooks/queries/useLeads';
import { useUpdateLeadStatus } from '../../hooks/mutations/useLeadMutations';
import ErrorTraits from '../../lib/traits/error.traits';
import { AvatarCell } from './_studentsData.jsx';

const STATUS_CLS = {
  New: 'bg-amber-500/10 text-amber-600',
  Contacted: 'bg-blue-500/10 text-blue-600',
  Closed: 'bg-[var(--muted)] text-[var(--muted-foreground)]',
};

const LEAD_STATUS_FILTERS = [
  {
    key: 'status',
    label: 'Status',
    type: 'select',
    options: [
      { label: 'All', value: '' },
      { label: 'New', value: 'New' },
      { label: 'Contacted', value: 'Contacted' },
      { label: 'Closed', value: 'Closed' },
    ],
  },
];

function LeadRowActions({ row, onStatus, pending }) {
  if (row.statusRaw === 'CLOSED') return null;

  const next =
    row.statusRaw === 'NEW'
      ? [{ status: 'CONTACTED', label: 'Mark contacted' }]
      : [{ status: 'CLOSED', label: 'Close lead' }];

  return (
    <div className="flex flex-wrap gap-1 justify-end">
      {next.map(({ status, label }) => (
        <button
          key={status}
          type="button"
          disabled={pending}
          onClick={() => onStatus(row, status)}
          className="px-2 py-1 text-[10px] font-bold rounded bg-theme-500/10 text-theme-600 hover:bg-theme-500/20 disabled:opacity-60"
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export default function StudentsInquiries() {
  const { data: leads = [], isLoading, isError, error } = useLeadsList();
  const updateMutation = useUpdateLeadStatus();

  const { search, setSearch, filters, setFilter, resetFilters, filtered } = useTableState(
    leads,
    ['studentName', 'studentEmail', 'guestPhone', 'propertyTitle', 'channel'],
    { status: 'status' },
    { status: 'New' },
  );

  const handleStatus = useCallback(
    async (row, status) => {
      try {
        await updateMutation.mutateAsync({ id: row.id, status });
        toast.success('Lead updated');
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [updateMutation],
  );

  const columns = useMemo(
    () => [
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
            <p className="text-[10px] text-theme-500">#{row.propertyId}</p>
          </div>
        ),
      },
      { key: 'channel', label: 'Channel', sortable: true, width: 'w-[100px]' },
      {
        key: 'status',
        label: 'Status',
        sortable: true,
        width: 'w-[100px]',
        render: (v) => (
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${STATUS_CLS[v] ?? ''}`}
          >
            {v}
          </span>
        ),
      },
      {
        key: 'lastInquiry',
        label: 'Last activity',
        sortable: true,
        width: 'w-[120px]',
        render: (v) => <span className="text-xs text-[var(--muted-foreground)]">{v}</span>,
      },
      {
        key: '_actions',
        label: '',
        width: 'w-[140px]',
        render: (_, row) => (
          <LeadRowActions row={row} onStatus={handleStatus} pending={updateMutation.isPending} />
        ),
      },
    ],
    [handleStatus, updateMutation.isPending],
  );

  const handleExport = useTableExport(columns, filtered, 'student-inquiries');

  if (isLoading) return <TablePageSkeleton showAddButton={false} />;

  if (isError) {
    return (
      <div className="text-center py-16 text-destructive text-sm font-semibold">
        {error?.message ?? 'Failed to load leads'}
      </div>
    );
  }

  return (
    <PageShell
      title="Inquiries / Leads"
      description="Property engagement leads (student accounts and guests) — messages, WhatsApp, phone, saves, views."
      searchValue={search}
      onSearch={setSearch}
      searchPlaceholder="Search student, listing, channel…"
      filters={LEAD_STATUS_FILTERS}
      filterValues={filters}
      onFilterChange={setFilter}
      onFilterReset={resetFilters}
      onExport={handleExport}
    >
      <DataTable columns={columns} data={filtered} rowKey="id" emptyMessage="No student leads yet." />
    </PageShell>
  );
}
