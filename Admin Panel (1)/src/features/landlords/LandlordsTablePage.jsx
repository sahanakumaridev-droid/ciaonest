import { useCallback, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { BadgeCheck } from 'lucide-react';
import { PageShell } from '../../components/ui/PageShell';
import TablePageSkeleton from '../../components/ui/TablePageSkeleton';
import ReasonCaptureDialog from '../../components/forms/ReasonCaptureDialog';
import { useTableExport } from '../../hooks/useTableExport';
import { useCityFilterOptions } from '../../hooks/useCityFilterOptions';
import { DataTable } from '../../components/ui/DataTable';
import DetailDrawer from '../../components/ui/DetailDrawer';
import { useTableState } from '../../hooks/useTableState';
import { useLandlordsList, useLandlordDetail } from '../../hooks/queries/useLandlords';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import landlordsService from '../../api/services/landlords.service.js';
import { mapLandlordRow } from '../../lib/mappers/landlord.mapper.js';
import queryKeys from '../../lib/queryKeys.js';
import {
  useUpdateLandlordStatus,
  useApproveLandlordVerification,
  useRejectLandlordVerification,
  useDeleteLandlord,
} from '../../hooks/mutations/useLandlordMutations';
import ErrorTraits from '../../lib/traits/error.traits';
import { useConfirmAction } from '../../hooks/useConfirmAction';
import {
  buildLandlordFilters,
  CNIC_FILTERS,
  CNIC_STATUS,
  AvatarCell,
  StatusBadge,
  RowActions,
  DocChip,
  LandlordDetailContent,
} from './_landlordsData.jsx';

/**
 * @param {{
 *   title: string,
 *   description: string,
 *   apiVerificationStatus?: 'PENDING'|'APPROVED'|'REJECTED',
 *   clientScope?: 'rejectedOrSuspended'|'hasDocuments'|null,
 *   showApprove?: boolean,
 *   showDocumentCols?: boolean,
 *   showListingsCol?: boolean,
 *   showStatusCol?: boolean,
 *   showBadgeCol?: boolean,
 *   joinedLabel?: string,
 *   filters?: object[],
 *   filterKeys?: Record<string, string>,
 *   searchFields?: string[],
 *   emptyMessage?: string,
 * }} props
 */
export default function LandlordsTablePage({
  title,
  description,
  apiVerificationStatus,
  clientScope = null,
  showApprove = false,
  showDocumentCols = false,
  showListingsCol = true,
  showStatusCol = true,
  showBadgeCol = false,
  joinedLabel = 'Joined',
  filterIncludeKeys = null,
  filterKeys = { status: 'status', city: 'city' },
  searchFields = ['name', 'email', 'phone', 'city'],
  emptyMessage = 'No landlords found.',
}) {
  const [selectedId, setSelectedId] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const { cityOptions } = useCityFilterOptions();
  const allFilters = buildLandlordFilters(cityOptions);
  const filters = filterIncludeKeys
    ? allFilters.filter((f) => filterIncludeKeys.includes(f.key))
    : allFilters;

  const apiFilters = useMemo(() => {
    const f = {};
    if (apiVerificationStatus) f.verificationStatus = apiVerificationStatus;
    return f;
  }, [apiVerificationStatus]);

  const enableServer = !clientScope;

  const paginated = usePaginatedList({
    queryKey: queryKeys.landlords.list({ ...apiFilters, mode: 'paginated' }),
    enabled: enableServer,
    fetchPage: async ({ page, limit }) => {
      const { items, meta } = await landlordsService.listLandlords({
        ...apiFilters,
        page,
        limit,
        paginated: 'true',
      });
      return { items: items.map(mapLandlordRow).filter(Boolean), meta };
    },
  });

  const listQuery = useLandlordsList(apiFilters);
  const landlords = enableServer ? paginated.items : listQuery.data ?? [];
  const isLoading = enableServer ? paginated.isLoading : listQuery.isLoading;
  const isError = enableServer ? paginated.isError : listQuery.isError;
  const error = enableServer ? paginated.error : listQuery.error;
  const { data: selectedDetail } = useLandlordDetail(selectedId, { enabled: Boolean(selectedId) });
  const statusMutation = useUpdateLandlordStatus();
  const approveMutation = useApproveLandlordVerification();
  const rejectMutation = useRejectLandlordVerification();
  const deleteMutation = useDeleteLandlord();
  const { confirm, ConfirmDialogHost } = useConfirmAction();

  const scoped = useMemo(() => {
    return landlords.filter((l) => {
      if (clientScope === 'rejectedOrSuspended') {
        return l.status === 'rejected' || l.status === 'suspended';
      }
      if (clientScope === 'hasDocuments') {
        return l.hasDocuments;
      }
      return true;
    });
  }, [landlords, clientScope]);

  const tableFilterKeys = showDocumentCols
    ? { cnicStatus: 'cnicStatus' }
    : filterKeys;

  const { search, setSearch, filters: filterValues, setFilter, resetFilters, filtered } =
    useTableState(scoped, searchFields, tableFilterKeys);

  const handleStatus = useCallback(
    async (userId, status, successMsg) => {
      try {
        await statusMutation.mutateAsync({ userId, status });
        toast.success(successMsg);
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [statusMutation],
  );

  const handleApprove = useCallback(
    async (userId) => {
      try {
        await approveMutation.mutateAsync(userId);
        toast.success('Landlord verification approved');
        setSelectedId((current) => (current === userId ? null : current));
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [approveMutation],
  );

  const handleDelete = useCallback(
    async (row) => {
      const listingNote =
        row.listings > 0
          ? ` This will also permanently delete ${row.listings} listing${row.listings === 1 ? '' : 's'}.`
          : '';
      const ok = await confirm({
        title: 'Delete landlord permanently?',
        description: `${row.name} (${row.email || 'no email'}) will be removed completely — this is not a soft delete and cannot be undone.${listingNote}`,
        confirmLabel: 'Delete permanently',
        variant: 'danger',
      });
      if (!ok) return;
      try {
        await deleteMutation.mutateAsync(row.id);
        toast.success('Landlord permanently deleted');
        setSelectedId((current) => (current === row.id ? null : current));
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [confirm, deleteMutation],
  );

  const handleRejectConfirm = useCallback(
    async (reason) => {
      if (!rejectTarget) return;
      try {
        await rejectMutation.mutateAsync({ userId: rejectTarget.id, rejectionReason: reason });
        toast.success('Resubmit requested — landlord has been notified');
        setSelectedId((current) => (current === rejectTarget.id ? null : current));
        setRejectTarget(null);
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [rejectMutation, rejectTarget],
  );

  const columns = useMemo(() => {
    const cols = [
      {
        key: 'name',
        label: 'Landlord',
        sortable: true,
        width: 'w-[240px]',
        render: (_, row) => <AvatarCell name={row.name} email={row.email} badge={row.badge} />,
      },
      { key: 'phone', label: 'Phone', sortable: false },
    ];

    if (showDocumentCols) {
      cols.push(
        {
          key: 'cnicFrontUrl',
          label: 'CNIC Front',
          sortable: false,
          render: (_, row) => <DocChip url={row.cnicFrontUrl} label="Front" />,
        },
        {
          key: 'cnicBackUrl',
          label: 'CNIC Back',
          sortable: false,
          render: (_, row) => <DocChip url={row.cnicBackUrl} label="Back" />,
        },
        {
          key: 'ownershipProofUrl',
          label: 'Proof',
          sortable: false,
          render: (_, row) => <DocChip url={row.ownershipProofUrl} label="Proof" />,
        },
      );
    } else {
      cols.push({ key: 'city', label: 'City', sortable: true });
      if (showListingsCol) {
        cols.push({
          key: 'listings',
          label: 'Listings',
          sortable: true,
          width: 'w-[90px]',
          render: (v) => <span className="text-xs font-bold">{v}</span>,
        });
      }
    }

    cols.push({
      key: 'joined',
      label: joinedLabel,
      sortable: true,
      width: 'w-[110px]',
      render: (v) => <span className="text-xs text-[var(--muted-foreground)]">{v}</span>,
    });

    if (showDocumentCols) {
      cols.push({
        key: 'cnicStatus',
        label: 'CNIC Status',
        sortable: true,
        width: 'w-[110px]',
        render: (v) => <StatusBadge value={v} map={CNIC_STATUS} />,
      });
    }

    if (showStatusCol && !showDocumentCols) {
      cols.push({
        key: 'status',
        label: 'Status',
        sortable: true,
        width: 'w-[110px]',
        render: (v) => <StatusBadge value={v} />,
      });
    }

    if (showBadgeCol) {
      cols.push({
        key: 'badge',
        label: 'Badge',
        sortable: false,
        width: 'w-[80px]',
        render: (v) =>
          v ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600">
              <BadgeCheck className="w-3.5 h-3.5" />
              Active
            </span>
          ) : (
            <span className="text-[10px] text-[var(--muted-foreground)]">—</span>
          ),
      });
    }

    cols.push({
      key: '_actions',
      label: '',
      width: 'w-[48px]',
      render: (_, row) => (
        <RowActions
          row={row}
          showApprove={showApprove}
          onView={(r) => setSelectedId(r.id)}
          onApprove={(r) => handleApprove(r.id)}
          onReject={(r) => setRejectTarget(r)}
          onSuspend={(r) => handleStatus(r.id, 'SUSPENDED', 'Landlord account suspended')}
          onActivate={(r) => handleStatus(r.id, 'ACTIVE', 'Landlord account activated')}
          onDelete={(r) => handleDelete(r)}
        />
      ),
    });

    return cols;
  }, [
    showDocumentCols,
    showListingsCol,
    showStatusCol,
    showBadgeCol,
    joinedLabel,
    showApprove,
    handleApprove,
    handleStatus,
    handleDelete,
  ]);

  const handleExport = useTableExport(columns, filtered, 'landlords');

  const pending =
    approveMutation.isPending
    || rejectMutation.isPending
    || statusMutation.isPending
    || deleteMutation.isPending;

  if (isLoading) return <TablePageSkeleton />;

  if (isError) {
    return (
      <div className="text-center py-16 text-destructive text-sm font-semibold">
        {error?.message ?? 'Failed to load landlords'}
      </div>
    );
  }

  const activeFilters = showDocumentCols ? CNIC_FILTERS : filters;

  return (
    <>
      <PageShell
        title={title}
        description={description}
        searchValue={search}
        onSearch={setSearch}
        searchPlaceholder="Search by name, email, phone, city…"
        filters={activeFilters}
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
        title={selectedDetail?.name ?? 'Landlord'}
        subtitle={selectedDetail?.email}
        width="max-w-md"
      >
        <LandlordDetailContent landlord={selectedDetail} />
        {selectedDetail && (
          <div className="mt-6 flex flex-wrap gap-2 border-t border-[var(--border)] pt-4">
            {selectedDetail.statusRaw === 'PENDING' && (
              <>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => handleApprove(selectedDetail.id)}
                  className="px-3 py-2 text-xs font-bold rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 disabled:opacity-60"
                >
                  Approve verification
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => setRejectTarget(selectedDetail)}
                  className="px-3 py-2 text-xs font-bold rounded-lg border border-destructive text-destructive hover:bg-destructive/10 disabled:opacity-60"
                >
                  Request resubmit
                </button>
              </>
            )}
            {selectedDetail.userStatus !== 'ACTIVE' && (
              <button
                type="button"
                disabled={pending}
                onClick={() => handleStatus(selectedDetail.id, 'ACTIVE', 'Landlord account activated')}
                className="px-3 py-2 text-xs font-bold rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 disabled:opacity-60"
              >
                Activate account
              </button>
            )}
            {selectedDetail.userStatus !== 'SUSPENDED' && (
              <button
                type="button"
                disabled={pending}
                onClick={() => handleStatus(selectedDetail.id, 'SUSPENDED', 'Landlord account suspended')}
                className="px-3 py-2 text-xs font-bold rounded-lg border border-destructive text-destructive hover:bg-destructive/10 disabled:opacity-60"
              >
                Suspend account
              </button>
            )}
            <button
              type="button"
              disabled={pending}
              onClick={() => handleDelete(selectedDetail)}
              className="px-3 py-2 text-xs font-bold rounded-lg bg-destructive text-white hover:bg-destructive/90 disabled:opacity-60"
            >
              Delete permanently
            </button>
          </div>
        )}
      </DetailDrawer>

      <ReasonCaptureDialog
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Request resubmit"
        description={rejectTarget ? `${rejectTarget.name} — explain what needs to be corrected` : undefined}
        submitLabel="Send resubmit request"
        required
        pending={rejectMutation.isPending}
        onSubmit={handleRejectConfirm}
      />
      {ConfirmDialogHost}
    </>
  );
}
