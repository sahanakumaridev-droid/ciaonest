import { useCallback, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { PageShell } from '../../components/ui/PageShell';
import TablePageSkeleton from '../../components/ui/TablePageSkeleton';
import ReasonCaptureDialog from '../../components/forms/ReasonCaptureDialog';
import { useTableExport } from '../../hooks/useTableExport';
import { useCityFilterOptions } from '../../hooks/useCityFilterOptions';
import { useConfirmAction } from '../../hooks/useConfirmAction';
import { DataTable } from '../../components/ui/DataTable';
import DetailDrawer from '../../components/ui/DetailDrawer';
import { useTableState } from '../../hooks/useTableState';
import { useReviewDetail } from '../../hooks/queries/useReviews';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import reviewsService from '../../api/services/reviews.service.js';
import { mapReviewRow } from '../../lib/mappers/review.mapper.js';
import queryKeys from '../../lib/queryKeys.js';
import { useRemoveReview, useFlagReview } from '../../hooks/mutations/useReviewMutations';
import ErrorTraits from '../../lib/traits/error.traits';
import {
  buildReviewColumns,
  buildReviewFilters,
  ReviewDetailContent,
} from './_reviewsData.jsx';

/**
 * @param {{
 *   title: string,
 *   description: string,
 *   apiStatus?: string,
 *   apiFlagged?: boolean,
 *   showStatusColumn?: boolean,
 *   emptyMessage?: string,
 * }} props
 */
export default function ReviewsTablePage({
  title,
  description,
  apiStatus,
  apiFlagged,
  showStatusColumn = true,
  emptyMessage = 'No reviews found.',
}) {
  const [selectedId, setSelectedId] = useState(null);
  const [flagTarget, setFlagTarget] = useState(null);
  const { cityOptions } = useCityFilterOptions();
  const { confirm, ConfirmDialogHost } = useConfirmAction();
  const reviewFilters = useMemo(() => buildReviewFilters(cityOptions), [cityOptions]);

  const apiFilters = useMemo(() => {
    const f = {};
    if (apiStatus) f.status = apiStatus;
    if (apiFlagged !== undefined) f.flagged = apiFlagged ? 'true' : 'false';
    return f;
  }, [apiStatus, apiFlagged]);

  const paginated = usePaginatedList({
    queryKey: queryKeys.reviews.list({ ...apiFilters, mode: 'paginated' }),
    fetchPage: async ({ page, limit }) => {
      const { items, meta } = await reviewsService.listReviews({
        ...apiFilters,
        page,
        limit,
        paginated: 'true',
      });
      return { items: items.map(mapReviewRow).filter(Boolean), meta };
    },
  });

  const reviews = paginated.items;
  const isLoading = paginated.isLoading;
  const isError = paginated.isError;
  const error = paginated.error;
  const { data: selectedDetail } = useReviewDetail(selectedId, { enabled: Boolean(selectedId) });
  const removeMutation = useRemoveReview();
  const flagMutation = useFlagReview();

  const pending = removeMutation.isPending || flagMutation.isPending;

  const { search, setSearch, filters, setFilter, resetFilters, filtered } = useTableState(
    reviews,
    ['student', 'property', 'landlord', 'text', 'city'],
    {
      status: 'status',
      rating: 'rating',
      city: 'city',
      submittedFrom: '__dateFrom_submitted',
      submittedTo: '__dateTo_submitted',
    },
  );

  const handleRemove = useCallback(
    async (row) => {
      const ok = await confirm({
        title: 'Remove review?',
        description: `This permanently removes the review from ${row.property}. It will no longer appear on the property page.`,
        confirmLabel: 'Remove',
        variant: 'danger',
      });
      if (!ok) return;

      try {
        await removeMutation.mutateAsync(row.id);
        toast.success('Review removed');
        setSelectedId((current) => (current === row.id ? null : current));
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [confirm, removeMutation],
  );

  const handleFlagConfirm = useCallback(
    async (reason) => {
      if (!flagTarget) return;
      try {
        await flagMutation.mutateAsync({
          id: flagTarget.id,
          flagged: true,
          flagReason: reason || null,
        });
        toast.success('Review flagged');
        setFlagTarget(null);
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [flagMutation, flagTarget],
  );

  const handleUnflag = useCallback(
    async (row) => {
      try {
        await flagMutation.mutateAsync({ id: row.id, flagged: false, flagReason: null });
        toast.success('Flag removed');
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [flagMutation],
  );

  const handlers = useMemo(
    () => ({
      onView: (row) => setSelectedId(row.id),
      onRemove: (row) => handleRemove(row),
      onToggleFlag: (row) => (row.flagged ? handleUnflag(row) : setFlagTarget(row)),
    }),
    [handleRemove, handleUnflag],
  );

  const columns = useMemo(
    () => buildReviewColumns(handlers, { showStatus: showStatusColumn }),
    [handlers, showStatusColumn],
  );

  const handleExport = useTableExport(columns, filtered, 'reviews');

  if (isLoading) return <TablePageSkeleton />;

  if (isError) {
    return (
      <div className="text-center py-16 text-destructive text-sm font-semibold">
        {error?.message ?? 'Failed to load reviews'}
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
        searchPlaceholder="Search by student, property, landlord…"
        filters={reviewFilters}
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
        title={selectedDetail ? `Review #${selectedDetail.id}` : 'Review'}
        subtitle={selectedDetail ? `${selectedDetail.student} · ${selectedDetail.property}` : ''}
      >
        <ReviewDetailContent
          review={selectedDetail}
          actions={{
            pending,
            onRemove: selectedDetail ? () => handleRemove(selectedDetail) : undefined,
            onToggleFlag: selectedDetail
              ? () =>
                  selectedDetail.flagged
                    ? handleUnflag(selectedDetail)
                    : setFlagTarget(selectedDetail)
              : undefined,
          }}
        />
      </DetailDrawer>

      <ReasonCaptureDialog
        open={Boolean(flagTarget)}
        onClose={() => setFlagTarget(null)}
        title="Flag review"
        description={flagTarget ? `${flagTarget.student} · ${flagTarget.property}` : undefined}
        submitLabel="Flag"
        required={false}
        pending={flagMutation.isPending}
        onSubmit={handleFlagConfirm}
      />

      {ConfirmDialogHost}
    </>
  );
}
