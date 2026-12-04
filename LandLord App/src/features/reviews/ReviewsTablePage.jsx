import { useMemo } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import { PageShell } from '../../components/ui/PageShell';
import { DataTable } from '../../components/ui/DataTable';
import { useTableState } from '../../hooks/useTableState';
import { useTableExport } from '../../hooks/useTableExport';
import { useReviewsList } from '../../hooks/queries/useReviews';
import { isUnansweredReview } from '../../lib/mappers/review.mapper';
import { REVIEW_COLUMNS } from './_reviewsData.jsx';

/**
 * @param {object} props
 * @param {'all'|'unanswered'|'replied'} [props.filterMode]
 */
export default function ReviewsTablePage({
  title,
  description,
  filterMode = 'all',
  emptyMessage = 'No reviews yet.',
  apiStatus,
}) {
  const apiFilters = useMemo(() => {
    const f = { paginated: 'false' };
    if (apiStatus) f.status = apiStatus;
    return f;
  }, [apiStatus]);

  const { data: reviews = [], isLoading, isError, error } = useReviewsList(apiFilters);

  const scoped = useMemo(() => {
    if (filterMode === 'unanswered') return reviews.filter(isUnansweredReview);
    if (filterMode === 'replied') return reviews.filter((r) => r.replied);
    return reviews;
  }, [reviews, filterMode]);

  const { search, setSearch, filtered } = useTableState(scoped, ['student', 'property', 'text']);
  const handleExport = useTableExport(REVIEW_COLUMNS, filtered, 'reviews');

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
        <p className="text-sm font-semibold">{error?.message ?? 'Failed to load reviews'}</p>
      </div>
    );
  }

  return (
    <PageShell
      title={title}
      description={description}
      searchValue={search}
      onSearch={setSearch}
      searchPlaceholder="Search reviews…"
      onExport={handleExport}
    >
      <DataTable columns={REVIEW_COLUMNS} data={filtered} rowKey="id" emptyMessage={emptyMessage} />
    </PageShell>
  );
}
