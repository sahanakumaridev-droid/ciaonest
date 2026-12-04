import { useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { PageShell } from '../../components/ui/PageShell';
import TablePageSkeleton from '../../components/ui/TablePageSkeleton';
import { useTableExport } from '../../hooks/useTableExport';
import { DataTable } from '../../components/ui/DataTable';
import { useTableState } from '../../hooks/useTableState';
import { useJobApplicationsList } from '../../hooks/queries/useJobs';
import { useUpdateJobApplication } from '../../hooks/mutations/useJobMutations';
import ErrorTraits from '../../lib/traits/error.traits';
import { APPLICATION_COLUMNS, APP_STATUS } from './_jobsData.jsx';

const FILTERS = [
  {
    key: 'status',
    label: 'Status',
    type: 'select',
    options: Object.entries(APP_STATUS).map(([value, { label }]) => ({ label, value })),
  },
];

const STATUS_FLOW = {
  NEW: ['SHORTLISTED', 'REJECTED'],
  SHORTLISTED: ['HIRED', 'REJECTED'],
};

export default function JobsApplications() {
  const [searchParams] = useSearchParams();
  const jobId = searchParams.get('jobId');

  const apiFilters = useMemo(() => {
    const f = {};
    if (jobId) f.jobId = jobId;
    return f;
  }, [jobId]);

  const { data: applications = [], isLoading, isError, error } = useJobApplicationsList(apiFilters);
  const updateMutation = useUpdateJobApplication();

  const { search, setSearch, filters, setFilter, resetFilters, filtered } = useTableState(
    applications,
    ['applicant', 'jobTitle', 'university', 'studentEmail'],
    { status: 'status' },
  );

  const handleStatus = useCallback(
    async (row, nextStatus) => {
      try {
        await updateMutation.mutateAsync({ id: row.id, status: nextStatus });
        toast.success('Application updated');
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [updateMutation],
  );

  const columns = useMemo(() => {
    return [
      ...APPLICATION_COLUMNS,
      {
        key: '_actions',
        label: '',
        width: 'w-[120px]',
        render: (_, row) => {
          const next = STATUS_FLOW[row.statusRaw] ?? [];
          if (!next.length) return null;
          return (
            <div className="flex flex-wrap gap-1 justify-end">
              {next.includes('SHORTLISTED') && (
                <button
                  type="button"
                  disabled={updateMutation.isPending}
                  onClick={() => handleStatus(row, 'SHORTLISTED')}
                  className="px-2 py-1 text-[10px] font-bold rounded bg-blue-500/10 text-blue-600"
                >
                  Shortlist
                </button>
              )}
              {next.includes('HIRED') && (
                <button
                  type="button"
                  disabled={updateMutation.isPending}
                  onClick={() => handleStatus(row, 'HIRED')}
                  className="px-2 py-1 text-[10px] font-bold rounded bg-violet-500/10 text-violet-600"
                >
                  Hire
                </button>
              )}
              {next.includes('REJECTED') && (
                <button
                  type="button"
                  disabled={updateMutation.isPending}
                  onClick={() => handleStatus(row, 'REJECTED')}
                  className="px-2 py-1 text-[10px] font-bold rounded bg-destructive/10 text-destructive"
                >
                  Reject
                </button>
              )}
            </div>
          );
        },
      },
    ];
  }, [handleStatus, updateMutation.isPending]);

  const handleExport = useTableExport(columns, filtered, 'job-applications');

  if (isLoading) return <TablePageSkeleton showAddButton={false} />;

  if (isError) {
    return (
      <div className="text-center py-16 text-destructive text-sm font-semibold">
        {error?.message ?? 'Failed to load applications'}
      </div>
    );
  }

  return (
    <PageShell
      title="Applications"
      description={
        jobId
          ? `Applications for job #${jobId}.`
          : 'Student applications across all posted jobs.'
      }
      searchValue={search}
      onSearch={setSearch}
      searchPlaceholder="Search applicants or jobs…"
      filters={FILTERS}
      filterValues={filters}
      onFilterChange={setFilter}
      onFilterReset={resetFilters}
      onExport={handleExport}
    >
      <DataTable columns={columns} data={filtered} rowKey="id" emptyMessage="No applications." />
    </PageShell>
  );
}
