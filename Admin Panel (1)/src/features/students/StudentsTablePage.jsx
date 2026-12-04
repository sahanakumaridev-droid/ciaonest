import { useCallback, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { PageShell } from '../../components/ui/PageShell';
import TablePageSkeleton from '../../components/ui/TablePageSkeleton';
import { useTableExport } from '../../hooks/useTableExport';
import { DataTable } from '../../components/ui/DataTable';
import DetailDrawer from '../../components/ui/DetailDrawer';
import { useTableState } from '../../hooks/useTableState';
import studentsService from '../../api/services/students.service.js';
import { mapStudentRow } from '../../lib/mappers/student.mapper.js';
import queryKeys from '../../lib/queryKeys.js';
import { useStudentsList, useStudentDetail } from '../../hooks/queries/useStudents';
import { useUpdateStudentStatus } from '../../hooks/mutations/useStudentMutations';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import { useCityFilterOptions } from '../../hooks/useCityFilterOptions';
import ErrorTraits from '../../lib/traits/error.traits';
import {
  buildStudentFilters,
  AvatarCell,
  StatusBadge,
  RowActions,
  StudentDetailContent,
} from './_studentsData.jsx';

const BASE_COLUMNS = [
  {
    key: 'name',
    label: 'Student',
    sortable: true,
    width: 'w-[220px]',
    render: (_, row) => <AvatarCell name={row.name} email={row.email} />,
  },
  { key: 'phone', label: 'Phone', sortable: false },
  { key: 'university', label: 'University', sortable: true },
  { key: 'city', label: 'City', sortable: true },
  {
    key: 'saved',
    label: 'Saved',
    sortable: true,
    width: 'w-[80px]',
    render: (v) => <span className="text-xs font-bold">{v}</span>,
  },
  {
    key: 'inquiries',
    label: 'Inquiries',
    sortable: true,
    width: 'w-[90px]',
    render: (v) => <span className="text-xs font-bold">{v}</span>,
  },
  {
    key: 'joined',
    label: 'Joined',
    sortable: true,
    width: 'w-[110px]',
    render: (v) => <span className="text-xs text-[var(--muted-foreground)]">{v}</span>,
  },
  {
    key: 'status',
    label: 'Status',
    sortable: true,
    width: 'w-[100px]',
    render: (v) => <StatusBadge value={v} />,
  },
];

/**
 * @param {{
 *   title: string,
 *   description: string,
 *   apiStatus?: 'ACTIVE'|'PENDING'|'SUSPENDED',
 *   minSaved?: number,
 *   minInquiries?: number,
 *   showEngagementCols?: boolean,
 *   filterIncludeKeys?: string[]|null,
 *   serverPaginate?: boolean,
 *   emptyMessage?: string,
 * }} props
 */
export default function StudentsTablePage({
  title,
  description,
  apiStatus,
  minSaved = 0,
  minInquiries = 0,
  showEngagementCols = true,
  filterIncludeKeys = null,
  serverPaginate = true,
  emptyMessage = 'No students found.',
}) {
  const [selectedId, setSelectedId] = useState(null);
  const { cityOptions } = useCityFilterOptions();
  const tableFilters = useMemo(() => {
    const built = buildStudentFilters(cityOptions);
    return filterIncludeKeys ? built.filter((f) => filterIncludeKeys.includes(f.key)) : built;
  }, [cityOptions, filterIncludeKeys]);

  const apiFilters = useMemo(() => {
    const f = {};
    if (apiStatus) f.status = apiStatus;
    return f;
  }, [apiStatus]);

  const useClientScope = minSaved > 0 || minInquiries > 0;
  const enableServer = serverPaginate && !useClientScope;

  const paginated = usePaginatedList({
    queryKey: queryKeys.students.list({ ...apiFilters, mode: 'paginated' }),
    enabled: enableServer,
    fetchPage: async ({ page, limit }) => {
      const { items, meta } = await studentsService.listStudents({
        ...apiFilters,
        page,
        limit,
        paginated: 'true',
      });
      return { items: items.map(mapStudentRow).filter(Boolean), meta };
    },
  });

  const listQuery = useStudentsList(apiFilters);
  const students = enableServer ? paginated.items : listQuery.data ?? [];
  const isLoading = enableServer ? paginated.isLoading : listQuery.isLoading;
  const isError = enableServer ? paginated.isError : listQuery.isError;
  const error = enableServer ? paginated.error : listQuery.error;
  const { data: selectedDetail } = useStudentDetail(selectedId, { enabled: Boolean(selectedId) });
  const statusMutation = useUpdateStudentStatus();

  const scoped = useMemo(() => {
    return students.filter((s) => {
      if (minSaved > 0 && (s.saved ?? 0) < minSaved) return false;
      if (minInquiries > 0 && (s.inquiries ?? 0) < minInquiries) return false;
      return true;
    });
  }, [students, minSaved, minInquiries]);

  const { search, setSearch, filters: filterValues, setFilter, resetFilters, filtered } =
    useTableState(scoped, ['name', 'email', 'phone', 'university', 'city'], {
      status: 'status',
      city: 'city',
    });

  const handleStatus = useCallback(async (userId, status, successMsg) => {
    try {
      await statusMutation.mutateAsync({ userId, status });
      toast.success(successMsg);
      setSelectedId((current) => (current === userId ? null : current));
    } catch (err) {
      toast.error(ErrorTraits.normalize(err).message);
    }
  }, [statusMutation]);

  const columns = useMemo(() => {
    const cols = showEngagementCols
      ? BASE_COLUMNS
      : BASE_COLUMNS.filter((c) => c.key !== 'saved' && c.key !== 'inquiries');
    return [
      ...cols,
      {
        key: '_actions',
        label: '',
        width: 'w-[48px]',
        render: (_, row) => (
          <RowActions
            row={row}
            onView={(r) => setSelectedId(r.id)}
            onSuspend={(r) => handleStatus(r.id, 'SUSPENDED', 'Student suspended')}
            onActivate={(r) => handleStatus(r.id, 'ACTIVE', 'Student activated')}
          />
        ),
      },
    ];
  }, [showEngagementCols, handleStatus]);

  const handleExport = useTableExport(columns, filtered, 'students');

  if (isLoading) return <TablePageSkeleton />;

  if (isError) {
    return (
      <div className="text-center py-16 text-destructive text-sm font-semibold">
        {error?.message ?? 'Failed to load students'}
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
        searchPlaceholder="Search by name, email, phone, university…"
        filters={tableFilters}
        filterValues={filterValues}
        onFilterChange={setFilter}
        onFilterReset={resetFilters}
        onExport={handleExport}
      >
        <DataTable
          columns={columns}
          data={filtered}
          rowKey="id"
          emptyMessage={emptyMessage}
          pagination={
            enableServer
              ? {
                  mode: 'server',
                  page: paginated.pagination.page,
                  pageSize: paginated.pagination.limit,
                  total: paginated.pagination.total,
                  totalPages: paginated.pagination.totalPages,
                  onPageChange: paginated.pagination.setPage,
                  onPageSizeChange: paginated.pagination.setLimit,
                }
              : undefined
          }
        />
      </PageShell>

      <DetailDrawer
        open={Boolean(selectedId)}
        onClose={() => setSelectedId(null)}
        title={selectedDetail?.name ?? 'Student'}
        subtitle={selectedDetail?.email}
        width="max-w-md"
      >
        <StudentDetailContent student={selectedDetail} />
        {selectedDetail && (
          <div className="mt-6 flex flex-wrap gap-2 border-t border-[var(--border)] pt-4">
            {selectedDetail.statusRaw !== 'ACTIVE' && (
              <button
                type="button"
                disabled={statusMutation.isPending}
                onClick={() => handleStatus(selectedDetail.id, 'ACTIVE', 'Student activated')}
                className="px-3 py-2 text-xs font-bold rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 disabled:opacity-60"
              >
                Activate account
              </button>
            )}
            {selectedDetail.statusRaw !== 'SUSPENDED' && (
              <button
                type="button"
                disabled={statusMutation.isPending}
                onClick={() => handleStatus(selectedDetail.id, 'SUSPENDED', 'Student suspended')}
                className="px-3 py-2 text-xs font-bold rounded-lg border border-destructive text-destructive hover:bg-destructive/10 disabled:opacity-60"
              >
                Suspend account
              </button>
            )}
          </div>
        )}
      </DetailDrawer>
    </>
  );
}
