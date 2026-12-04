import { useMemo, useState } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import { PageShell } from '../../components/ui/PageShell';
import { DataTable } from '../../components/ui/DataTable';
import { useTableState } from '../../hooks/useTableState';
import { useTableExport } from '../../hooks/useTableExport';
import { useComplaintsList } from '../../hooks/queries/useComplaints';
import { COMPLAINT_COLUMNS, COMPLAINT_TAB_STATUSES } from './_complaintsData.jsx';
import ComplaintDetailSheet from './ComplaintDetailSheet.jsx';

/**
 * @param {object} props
 * @param {'all'|'awaiting'|'underReview'|'resolved'} [props.tab]
 * @param {string} [props.statusFilter] - single API status
 */
export default function ComplaintsTablePage({
  title,
  description,
  tab = 'all',
  statusFilter,
  emptyMessage = 'No complaints.',
}) {
  const [selectedId, setSelectedId] = useState(null);

  const apiFilters = useMemo(() => {
    const f = { paginated: 'false' };
    if (statusFilter) f.status = statusFilter;
    return f;
  }, [statusFilter]);

  const { data: complaints = [], isLoading, isError, error } = useComplaintsList(apiFilters);

  const scoped = useMemo(() => {
    if (tab === 'awaiting') {
      return complaints.filter((c) => COMPLAINT_TAB_STATUSES.awaiting.includes(c.statusRaw));
    }
    if (tab === 'underReview') {
      return complaints.filter((c) => COMPLAINT_TAB_STATUSES.underReview.includes(c.statusRaw));
    }
    if (tab === 'resolved') {
      return complaints.filter((c) => COMPLAINT_TAB_STATUSES.resolved.includes(c.statusRaw));
    }
    return complaints;
  }, [complaints, tab]);

  const { search, setSearch, filtered } = useTableState(scoped, ['subject', 'property', 'refNo']);
  const handleExport = useTableExport(COMPLAINT_COLUMNS, filtered, 'complaints');

  const columns = useMemo(
    () => COMPLAINT_COLUMNS.map((col) => {
      if (col.key !== '_actions') return col;
      return {
        ...col,
        render: (_, r) => (
          <button
            type="button"
            onClick={() => setSelectedId(r.id)}
            className="text-[10px] font-bold text-theme-500 hover:underline"
          >
            View
          </button>
        ),
      };
    }),
    [],
  );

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
        <p className="text-sm font-semibold">{error?.message ?? 'Failed to load complaints'}</p>
      </div>
    );
  }

  return (
    <>
      <PageShell
        title={title}
        description={description}
        searchValue={search}
        onSearch={setSearch}
        searchPlaceholder="Search complaints…"
        onExport={handleExport}
      >
        <DataTable columns={columns} data={filtered} rowKey="id" emptyMessage={emptyMessage} />
      </PageShell>
      {selectedId && (
        <ComplaintDetailSheet complaintId={selectedId} onClose={() => setSelectedId(null)} />
      )}
    </>
  );
}
