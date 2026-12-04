import { useCallback, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { PageShell } from '../../components/ui/PageShell';
import TablePageSkeleton from '../../components/ui/TablePageSkeleton';
import { useTableExport } from '../../hooks/useTableExport';
import { useCityFilterOptions } from '../../hooks/useCityFilterOptions';
import ReasonCaptureDialog from '../../components/forms/ReasonCaptureDialog';
import { DataTable } from '../../components/ui/DataTable';
import DetailDrawer from '../../components/ui/DetailDrawer';
import { useTableState } from '../../hooks/useTableState';
import { useComplaintDetail } from '../../hooks/queries/useComplaints';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import complaintsService from '../../api/services/complaints.service.js';
import { mapComplaintRow } from '../../lib/mappers/complaint.mapper.js';
import queryKeys from '../../lib/queryKeys.js';
import { useUpdateComplaint, useAddComplaintResponse } from '../../hooks/mutations/useComplaintMutations';
import ErrorTraits from '../../lib/traits/error.traits';
import {
  BASE_COLS,
  buildComplaintFilters,
  StatusBadge,
  RowActions,
  ComplaintDetailContent,
} from './_complaintsData.jsx';

/**
 * @param {{
 *   title: string,
 *   description: string,
 *   apiStatus?: string,
 *   showStatusColumn?: boolean,
 *   emptyMessage?: string,
 * }} props
 */
export default function ComplaintsTablePage({
  title,
  description,
  apiStatus,
  showStatusColumn = true,
  emptyMessage = 'No complaints found.',
}) {
  const [selectedId, setSelectedId] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const { cityOptions } = useCityFilterOptions();
  const complaintFilters = useMemo(() => buildComplaintFilters(cityOptions), [cityOptions]);

  const apiFilters = useMemo(() => {
    const f = {};
    if (apiStatus) f.status = apiStatus;
    return f;
  }, [apiStatus]);

  const paginated = usePaginatedList({
    queryKey: queryKeys.complaints.list({ ...apiFilters, mode: 'paginated' }),
    fetchPage: async ({ page, limit }) => {
      const { items, meta } = await complaintsService.listComplaints({
        ...apiFilters,
        page,
        limit,
        paginated: 'true',
      });
      return { items: items.map(mapComplaintRow).filter(Boolean), meta };
    },
  });

  const complaints = paginated.items;
  const isLoading = paginated.isLoading;
  const isError = paginated.isError;
  const error = paginated.error;
  const { data: selectedDetail } = useComplaintDetail(selectedId, { enabled: Boolean(selectedId) });
  const updateMutation = useUpdateComplaint();
  const responseMutation = useAddComplaintResponse();

  const pending = updateMutation.isPending || responseMutation.isPending;

  const { search, setSearch, filters, setFilter, resetFilters, filtered } = useTableState(
    complaints,
    ['subject', 'complainant', 'landlord', 'city', 'refNo'],
    {
      status: 'status',
      type: 'type',
      priority: 'priority',
      city: 'city',
      submittedFrom: '__dateFrom_submitted',
      submittedTo: '__dateTo_submitted',
    },
  );

  const setStatus = useCallback(
    async (id, status, successMsg) => {
      try {
        await updateMutation.mutateAsync({ id, status });
        toast.success(successMsg);
        if (status === 'RESOLVED' || status === 'REJECTED') {
          setSelectedId((current) => (current === id ? null : current));
        }
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [updateMutation],
  );

  const handleRejectConfirm = useCallback(
    async (reason) => {
      if (!rejectTarget) return;
      try {
        if (reason?.trim()) {
          await responseMutation.mutateAsync({
            id: rejectTarget.id,
            body: reason.trim(),
            isInternal: true,
          });
        }
        await updateMutation.mutateAsync({ id: rejectTarget.id, status: 'REJECTED' });
        toast.success('Complaint rejected');
        setSelectedId((current) => (current === rejectTarget.id ? null : current));
        setRejectTarget(null);
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [rejectTarget, responseMutation, updateMutation],
  );

  const handleSubmitResponse = useCallback(
    async (body, isInternal) => {
      if (!selectedId) return;
      try {
        await responseMutation.mutateAsync({ id: selectedId, body, isInternal });
        toast.success(isInternal ? 'Internal note added' : 'Response posted');
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [responseMutation, selectedId],
  );

  const columns = useMemo(() => {
    const cols = [...BASE_COLS];
    if (showStatusColumn) {
      cols.push({
        key: 'status',
        label: 'Status',
        sortable: true,
        width: 'w-[120px]',
        render: (v) => <StatusBadge value={v} />,
      });
    }
    cols.push({
      key: '_actions',
      label: '',
      width: 'w-[48px]',
      render: (_, row) => (
        <RowActions
          row={row}
          onView={(r) => setSelectedId(r.id)}
          onUnderReview={(r) => setStatus(r.id, 'UNDER_REVIEW', 'Marked under review')}
          onResolve={(r) => setStatus(r.id, 'RESOLVED', 'Complaint resolved')}
          onReject={(r) => setRejectTarget(r)}
          onReopen={(r) => setStatus(r.id, 'PENDING', 'Complaint reopened')}
        />
      ),
    });
    return cols;
  }, [showStatusColumn, setStatus]);

  const handleExport = useTableExport(columns, filtered, 'complaints');

  if (isLoading) return <TablePageSkeleton />;

  if (isError) {
    return (
      <div className="text-center py-16 text-destructive text-sm font-semibold">
        {error?.message ?? 'Failed to load complaints'}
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
        filters={complaintFilters}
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
      </PageShell>

      <DetailDrawer
        open={Boolean(selectedId)}
        onClose={() => setSelectedId(null)}
        title={selectedDetail?.subject ?? 'Complaint'}
        subtitle={selectedDetail ? `${selectedDetail.refNo} · ${selectedDetail.complainant}` : ''}
        width="max-w-xl"
      >
        <ComplaintDetailContent
          complaint={selectedDetail}
          actions={{
            pending,
            onStatus: (status) => {
              if (!selectedId) return;
              if (status === 'REJECTED') {
                setRejectTarget({ id: selectedId, subject: selectedDetail?.subject });
                return;
              }
              setStatus(selectedId, status, 'Status updated');
            },
            onSubmitResponse: handleSubmitResponse,
          }}
        />
      </DetailDrawer>

      <ReasonCaptureDialog
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Reject complaint"
        description={rejectTarget?.subject}
        submitLabel="Reject"
        required={false}
        pending={pending}
        onSubmit={handleRejectConfirm}
      />
    </>
  );
}
