import { useCallback, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Flag } from 'lucide-react';
import { PageShell } from '../../components/ui/PageShell';
import TablePageSkeleton from '../../components/ui/TablePageSkeleton';
import { DataTable } from '../../components/ui/DataTable';
import DetailDrawer from '../../components/ui/DetailDrawer';
import ReasonCaptureDialog from '../../components/forms/ReasonCaptureDialog';
import { useTableExport } from '../../hooks/useTableExport';
import { useCityFilterOptions } from '../../hooks/useCityFilterOptions';
import { useConfirmAction } from '../../hooks/useConfirmAction';
import { useTableState } from '../../hooks/useTableState';
import { usePropertyDetail } from '../../hooks/queries/useProperties';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import propertiesService from '../../api/services/properties.service.js';
import { mapPropertyRow } from '../../lib/mappers/property.mapper.js';
import { buildPropertiesListParams } from '../../lib/propertiesListParams.js';
import queryKeys from '../../lib/queryKeys.js';
import {
  useApproveProperty,
  useRejectProperty,
  useDismissPropertyReport,
  useSetPropertyFeatured,
  useArchiveProperty,
  useDeleteProperty,
} from '../../hooks/mutations/usePropertyMutations';
import ErrorTraits from '../../lib/traits/error.traits';
import {
  buildPropertyFilters,
  buildReportFilters,
  TitleCell,
  LandlordCell,
  StatusBadge,
  RowActions,
  PropertyDetailContent,
} from './_propertiesData.jsx';

/**
 * @param {{
 *   title: string,
 *   description: string,
 *   apiStatus?: string,
 *   apiIsFeatured?: boolean,
 *   showApprove?: boolean,
 *   showFeature?: boolean,
 *   showUnfeature?: boolean,
 *   showArchive?: boolean,
 *   showDismissReport?: boolean,
 *   showDelete?: boolean,
 *   showStatusCol?: boolean,
 *   showReportCols?: boolean,
 *   showBedroomsCol?: boolean,
 *   filters?: object[],
 *   filterKeys?: Record<string, string>,
 *   searchFields?: string[],
 *   emptyMessage?: string,
 * }} props
 */
export default function PropertiesTablePage({
  title,
  description,
  apiStatus,
  apiIsFeatured,
  showApprove = false,
  showFeature = false,
  showUnfeature = false,
  showArchive = false,
  showDismissReport = false,
  showDelete = false,
  showStatusCol = true,
  showReportCols = false,
  showBedroomsCol = true,
  filterIncludeKeys = null,
  filterKeys = {
    status: 'status',
    type: 'type',
    city: 'city',
    submittedFrom: '__dateFrom_submitted',
    submittedTo: '__dateTo_submitted',
  },
  searchFields = ['title', 'landlord', 'landlordEmail', 'city', 'area', 'type'],
  emptyMessage = 'No listings found.',
}) {
  const [selectedId, setSelectedId] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);

  const apiFilters = useMemo(() => {
    const f = {};
    if (apiStatus) f.status = apiStatus;
    if (apiIsFeatured !== undefined) f.isFeatured = apiIsFeatured ? 'true' : 'false';
    return f;
  }, [apiStatus, apiIsFeatured]);

  const { search, setSearch, filters: filterValues, setFilter, resetFilters } =
    useTableState([], searchFields, filterKeys);

  const listParams = useMemo(
    () => buildPropertiesListParams(apiFilters, filterValues, search),
    [apiFilters, filterValues, search],
  );

  const paginated = usePaginatedList({
    queryKey: queryKeys.properties.list({ ...listParams, mode: 'paginated' }),
    fetchPage: async ({ page, limit }) => {
      const { items, meta } = await propertiesService.listProperties({
        ...listParams,
        page,
        limit,
        paginated: 'true',
      });
      return { items: items.map(mapPropertyRow).filter(Boolean), meta };
    },
  });

  const properties = paginated.items;
  const isLoading = paginated.isLoading;
  const isError = paginated.isError;
  const error = paginated.error;

  const { data: selectedDetail } = usePropertyDetail(selectedId, { enabled: Boolean(selectedId) });

  const approveMutation = useApproveProperty();
  const rejectMutation = useRejectProperty();
  const dismissMutation = useDismissPropertyReport();
  const featureMutation = useSetPropertyFeatured();
  const archiveMutation = useArchiveProperty();
  const deleteMutation = useDeleteProperty();

  const { cityOptions } = useCityFilterOptions();
  const { confirm, ConfirmDialogHost } = useConfirmAction();
  const allFilters = showReportCols ? buildReportFilters(cityOptions) : buildPropertyFilters(cityOptions);
  const activeFilters = filterIncludeKeys
    ? allFilters.filter((f) => filterIncludeKeys.includes(f.key))
    : allFilters;

  const handleSearch = useCallback((value) => {
    setSearch(value);
    paginated.pagination.setPage(1);
  }, [setSearch, paginated.pagination]);

  const handleFilterChange = useCallback((key, value) => {
    setFilter(key, value);
    paginated.pagination.setPage(1);
  }, [setFilter, paginated.pagination]);

  const pending =
    approveMutation.isPending ||
    rejectMutation.isPending ||
    dismissMutation.isPending ||
    featureMutation.isPending ||
    archiveMutation.isPending ||
    deleteMutation.isPending;

  const handleApprove = useCallback(
    async (id) => {
      try {
        await approveMutation.mutateAsync(id);
        toast.success('Listing approved');
        setSelectedId((current) => (current === id ? null : current));
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [approveMutation],
  );

  const handleRejectConfirm = useCallback(
    async (reason) => {
      if (!rejectTarget) return;
      try {
        await rejectMutation.mutateAsync({ id: rejectTarget.id, rejectionReason: reason });
        toast.success('Listing rejected');
        setSelectedId((current) => (current === rejectTarget.id ? null : current));
        setRejectTarget(null);
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [rejectMutation, rejectTarget],
  );

  const handleDismissReport = useCallback(
    async (id) => {
      try {
        await dismissMutation.mutateAsync(id);
        toast.success('Report dismissed; listing restored');
        setSelectedId((current) => (current === id ? null : current));
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [dismissMutation],
  );

  const handleFeature = useCallback(
    async (id, isFeatured) => {
      try {
        await featureMutation.mutateAsync({ id, isFeatured });
        toast.success(isFeatured ? 'Listing marked as featured' : 'Featured removed');
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [featureMutation],
  );

  const handleArchive = useCallback(
    async (id) => {
      const ok = await confirm({
        title: 'Archive listing?',
        description: 'It will no longer be visible to students.',
        confirmLabel: 'Archive',
        variant: 'danger',
      });
      if (!ok) return;
      try {
        await archiveMutation.mutateAsync(id);
        toast.success('Listing archived');
        setSelectedId((current) => (current === id ? null : current));
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [archiveMutation, confirm],
  );

  const handleDelete = useCallback(
    async (id) => {
      const ok = await confirm({
        title: 'Delete listing permanently?',
        description: 'This cannot be undone.',
        confirmLabel: 'Delete',
        variant: 'danger',
      });
      if (!ok) return;
      try {
        await deleteMutation.mutateAsync(id);
        toast.success('Listing deleted');
        setSelectedId((current) => (current === id ? null : current));
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [deleteMutation, confirm],
  );

  const columns = useMemo(() => {
    const cols = [
      {
        key: 'title',
        label: 'Listing',
        sortable: true,
        width: 'w-[260px]',
        render: (_, row) => (
          <TitleCell
            title={row.title}
            type={row.type}
            area={row.area}
            city={row.city}
            featured={row.featured}
          />
        ),
      },
      {
        key: 'landlord',
        label: 'Landlord',
        sortable: true,
        width: 'w-[160px]',
        render: (_, row) => <LandlordCell name={row.landlord} />,
      },
    ];

    if (!showReportCols) {
      cols.push({ key: 'type', label: 'Type', sortable: true });
      cols.push({ key: 'city', label: 'City', sortable: true });
      if (showBedroomsCol) {
        cols.push({
          key: 'bedrooms',
          label: 'Beds',
          sortable: true,
          width: 'w-[60px]',
          render: (v) => <span className="text-xs font-bold">{v}</span>,
        });
      }
      cols.push({
        key: 'rentFormatted',
        label: 'Rent/mo',
        sortable: false,
        render: (v) => <span className="text-xs font-semibold">{v}</span>,
      });
    } else {
      cols.push({ key: 'city', label: 'City', sortable: true });
      cols.push({
        key: 'reportCount',
        label: 'Reports',
        sortable: true,
        width: 'w-[80px]',
        render: (v) => (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-orange-600">
            <Flag className="w-3 h-3" />
            {v}/3
          </span>
        ),
      });
      cols.push({
        key: 'reportReason',
        label: 'Reason',
        sortable: true,
        render: (v) => <span className="text-xs text-[var(--muted-foreground)] line-clamp-2">{v || '—'}</span>,
      });
    }

    cols.push({
      key: 'submitted',
      label: showReportCols ? 'Reported' : 'Submitted',
      sortable: true,
      width: 'w-[110px]',
      render: (v) => <span className="text-xs text-[var(--muted-foreground)]">{v}</span>,
    });

    if (showStatusCol && !showReportCols) {
      cols.push({
        key: 'status',
        label: 'Status',
        sortable: true,
        width: 'w-[100px]',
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
          showApprove={showApprove}
          showFeature={showFeature}
          showUnfeature={showUnfeature}
          showArchive={showArchive}
          showDismissReport={showDismissReport}
          showDelete={showDelete}
          onView={(r) => setSelectedId(r.id)}
          onApprove={(r) => handleApprove(r.id)}
          onReject={(r) => setRejectTarget(r)}
          onDismissReport={(r) => handleDismissReport(r.id)}
          onFeature={(r) => handleFeature(r.id, true)}
          onUnfeature={(r) => handleFeature(r.id, false)}
          onArchive={(r) => handleArchive(r.id)}
          onDelete={(r) => handleDelete(r.id)}
        />
      ),
    });

    return cols;
  }, [
    showReportCols,
    showBedroomsCol,
    showStatusCol,
    showApprove,
    showFeature,
    showUnfeature,
    showArchive,
    showDismissReport,
    showDelete,
    handleApprove,
    handleDismissReport,
    handleFeature,
    handleArchive,
    handleDelete,
  ]);

  const handleExport = useTableExport(columns, properties, 'properties');

  if (isLoading) return <TablePageSkeleton columnCount={6} />;

  if (isError) {
    return (
      <div className="text-center py-16 text-destructive text-sm font-semibold">
        {error?.message ?? 'Failed to load listings'}
      </div>
    );
  }

  return (
    <>
      <PageShell
        title={title}
        description={description}
        searchValue={search}
        onSearch={handleSearch}
        searchPlaceholder="Search by title, landlord, city, type…"
        filters={activeFilters}
        filterValues={filterValues}
        onFilterChange={handleFilterChange}
        onFilterReset={() => {
          resetFilters();
          paginated.pagination.setPage(1);
        }}
        onExport={handleExport}
      >
        <DataTable
          columns={columns}
          data={properties}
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
        title={selectedDetail?.title ?? 'Listing'}
        subtitle={selectedDetail ? `${selectedDetail.area}, ${selectedDetail.city}` : undefined}
        width="max-w-md"
      >
        <PropertyDetailContent property={selectedDetail} />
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
                  Approve
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => setRejectTarget(selectedDetail)}
                  className="px-3 py-2 text-xs font-bold rounded-lg border border-destructive text-destructive hover:bg-destructive/10 disabled:opacity-60"
                >
                  Reject
                </button>
              </>
            )}
            {selectedDetail.statusRaw === 'REPORTED' && (
              <>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => handleDismissReport(selectedDetail.id)}
                  className="px-3 py-2 text-xs font-bold rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 disabled:opacity-60"
                >
                  Dismiss report
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => handleArchive(selectedDetail.id)}
                  className="px-3 py-2 text-xs font-bold rounded-lg border border-[var(--border)] hover:bg-[var(--muted)] disabled:opacity-60"
                >
                  Archive
                </button>
              </>
            )}
            {selectedDetail.statusRaw === 'ACTIVE' && !selectedDetail.isFeatured && (
              <button
                type="button"
                disabled={pending}
                onClick={() => handleFeature(selectedDetail.id, true)}
                className="px-3 py-2 text-xs font-bold rounded-lg bg-violet-500 text-white hover:bg-violet-600 disabled:opacity-60"
              >
                Mark featured
              </button>
            )}
            {selectedDetail.isFeatured && (
              <button
                type="button"
                disabled={pending}
                onClick={() => handleFeature(selectedDetail.id, false)}
                className="px-3 py-2 text-xs font-bold rounded-lg border border-violet-500/40 text-violet-600 hover:bg-violet-500/10 disabled:opacity-60"
              >
                Remove featured
              </button>
            )}
            {selectedDetail.statusRaw !== 'ARCHIVED' && selectedDetail.statusRaw !== 'REPORTED' && (
              <button
                type="button"
                disabled={pending}
                onClick={() => handleArchive(selectedDetail.id)}
                className="px-3 py-2 text-xs font-bold rounded-lg border border-[var(--border)] hover:bg-[var(--muted)] disabled:opacity-60"
              >
                Archive
              </button>
            )}
          </div>
        )}
      </DetailDrawer>

      <ReasonCaptureDialog
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Reject listing"
        description={rejectTarget ? `"${rejectTarget.title}"` : undefined}
        submitLabel="Reject listing"
        pending={rejectMutation.isPending}
        onSubmit={handleRejectConfirm}
      />
      {ConfirmDialogHost}
    </>
  );
}
