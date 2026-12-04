import { useMemo } from 'react';
import { CheckCircle, XCircle } from 'lucide-react';
import { PageShell } from '../../components/ui/PageShell';
import TablePageSkeleton from '../../components/ui/TablePageSkeleton';
import { DataTable } from '../../components/ui/DataTable';
import { useTableState } from '../../hooks/useTableState';
import { useReferralsList } from '../../hooks/queries/useReferrals';
import { useTableExport } from '../../hooks/useTableExport';

const REFERRAL_FILTERS = [
  {
    key: 'signup',
    label: 'Signup',
    options: [
      { value: '', label: 'All' },
      { value: 'yes', label: 'Completed' },
      { value: 'no', label: 'Pending' },
    ],
  },
  {
    key: 'booking',
    label: 'Booking',
    options: [
      { value: '', label: 'All' },
      { value: 'yes', label: 'Completed' },
      { value: 'no', label: 'Pending' },
    ],
  },
];

function BoolBadge({ done, doneLabel, pendingLabel }) {
  return done ? (
    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600">
      <CheckCircle className="w-3.5 h-3.5" />
      {doneLabel}
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[var(--muted-foreground)]">
      <XCircle className="w-3.5 h-3.5" />
      {pendingLabel}
    </span>
  );
}

/**
 * @param {{
 *   title: string,
 *   description: string,
 *   emptyMessage?: string,
 * }} props
 */
export default function ReferralsTablePage({ title, description, emptyMessage = 'No referrals found.' }) {
  const { data: referrals = [], isLoading, isError, error } = useReferralsList();

  const { search, setSearch, filters, setFilter, resetFilters, filtered } = useTableState(
    referrals,
    ['referrer', 'referrerEmail', 'referred', 'referredEmail', 'code'],
    { signup: 'signup', booking: 'booking' },
  );

  const columns = useMemo(
    () => [
      {
        key: 'referrer',
        label: 'Referrer',
        sortable: true,
        width: 'w-[200px]',
        render: (_, row) => (
          <div className="min-w-0">
            <p className="text-xs font-bold truncate">{row.referrer}</p>
            <p className="text-[10px] text-[var(--muted-foreground)] truncate">{row.referrerEmail}</p>
          </div>
        ),
      },
      {
        key: 'referred',
        label: 'Referred',
        sortable: true,
        width: 'w-[200px]',
        render: (_, row) => (
          <div className="min-w-0">
            <p className="text-xs font-bold truncate">{row.referred}</p>
            <p className="text-[10px] text-[var(--muted-foreground)] truncate">{row.referredEmail}</p>
          </div>
        ),
      },
      {
        key: 'code',
        label: 'Code',
        sortable: true,
        width: 'w-[120px]',
        render: (v) => <span className="text-xs font-mono font-bold">{v}</span>,
      },
      {
        key: 'signupCompleted',
        label: 'Signup',
        sortable: true,
        width: 'w-[100px]',
        render: (v) => <BoolBadge done={v} doneLabel="Done" pendingLabel="Pending" />,
      },
      {
        key: 'bookingCompleted',
        label: 'Booking',
        sortable: true,
        width: 'w-[100px]',
        render: (v) => <BoolBadge done={v} doneLabel="Done" pendingLabel="Pending" />,
      },
      {
        key: 'creditPoints',
        label: 'Points',
        sortable: true,
        width: 'w-[100px]',
        render: (v) => <span className="text-xs font-bold">{Number(v).toLocaleString()}</span>,
      },
      {
        key: 'created',
        label: 'Invited',
        sortable: true,
        width: 'w-[110px]',
        render: (v) => <span className="text-xs text-[var(--muted-foreground)]">{v}</span>,
      },
    ],
    [],
  );

  const handleExport = useTableExport(columns, filtered, 'referrals');

  if (isLoading) return <TablePageSkeleton />;

  if (isError) {
    return (
      <div className="text-center py-16 text-destructive text-sm font-semibold">
        {error?.message ?? 'Failed to load referrals'}
      </div>
    );
  }

  return (
    <PageShell
      title={title}
      description={description}
      searchValue={search}
      onSearch={setSearch}
      searchPlaceholder="Search by referrer, referred, code…"
      filters={REFERRAL_FILTERS}
      filterValues={filters}
      onFilterChange={setFilter}
      onFilterReset={resetFilters}
      onExport={handleExport}
    >
      <DataTable columns={columns} data={filtered} rowKey="id" emptyMessage={emptyMessage} />
    </PageShell>
  );
}
