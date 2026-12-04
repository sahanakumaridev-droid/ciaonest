import { useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { PageShell } from '../../components/ui/PageShell';
import TablePageSkeleton from '../../components/ui/TablePageSkeleton';
import { DataTable } from '../../components/ui/DataTable';
import { useTableState } from '../../hooks/useTableState';
import { useCouponsList } from '../../hooks/queries/useCoupons';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import couponsService from '../../api/services/coupons.service.js';
import { mapCouponRow } from '../../lib/mappers/coupon.mapper.js';
import queryKeys from '../../lib/queryKeys.js';
import { useUpdateCoupon } from '../../hooks/mutations/useCouponMutations';
import ErrorTraits from '../../lib/traits/error.traits';
import { useTableExport } from '../../hooks/useTableExport';
import { useConfirmAction } from '../../hooks/useConfirmAction';
import { COUPON_COLUMNS, COUPON_FILTERS, RowActions } from './_couponsData.jsx';

/**
 * @param {{
 *   title: string,
 *   description: string,
 *   apiStatus?: string,
 *   clientScope?: 'inactive'|null,
 *   showCreate?: boolean,
 *   emptyMessage?: string,
 * }} props
 */
export default function CouponsTablePage({
  title,
  description,
  apiStatus,
  clientScope = null,
  showCreate = true,
  emptyMessage = 'No coupons found.',
}) {
  const navigate = useNavigate();
  const { confirm, ConfirmDialogHost } = useConfirmAction();
  const apiFilters = useMemo(() => {
    const f = {};
    if (apiStatus) f.status = apiStatus;
    return f;
  }, [apiStatus]);

  const enableServer = !clientScope;

  const paginated = usePaginatedList({
    queryKey: queryKeys.coupons.list({ ...apiFilters, mode: 'paginated' }),
    enabled: enableServer,
    fetchPage: async ({ page, limit }) => {
      const { items, meta } = await couponsService.listCoupons({
        ...apiFilters,
        page,
        limit,
        paginated: 'true',
      });
      return { items: items.map(mapCouponRow).filter(Boolean), meta };
    },
  });

  const listQuery = useCouponsList(apiFilters);
  const coupons = enableServer ? paginated.items : listQuery.data ?? [];
  const isLoading = enableServer ? paginated.isLoading : listQuery.isLoading;
  const isError = enableServer ? paginated.isError : listQuery.isError;
  const error = enableServer ? paginated.error : listQuery.error;
  const updateMutation = useUpdateCoupon();

  const scoped = useMemo(() => {
    if (clientScope === 'inactive') {
      return coupons.filter((c) => c.status === 'expired' || c.status === 'disabled');
    }
    return coupons;
  }, [coupons, clientScope]);

  const { search, setSearch, filters, setFilter, resetFilters, filtered } = useTableState(
    scoped,
    ['code', 'university', 'discount'],
    { status: 'status', type: 'type' },
  );

  const handleDisable = useCallback(
    async (row) => {
      const ok = await confirm({
        title: 'Disable coupon?',
        description: `Coupon ${row.code} will no longer be redeemable.`,
        confirmLabel: 'Disable',
        variant: 'danger',
      });
      if (!ok) return;
      try {
        await updateMutation.mutateAsync({ id: row.id, status: 'DISABLED' });
        toast.success('Coupon disabled');
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [updateMutation, confirm],
  );

  const columns = useMemo(
    () => [
      ...COUPON_COLUMNS,
      {
        key: '_actions',
        label: '',
        width: 'w-[48px]',
        render: (_, r) => (
          <RowActions
            row={r}
            onEdit={(row) => navigate(`/coupons/${row.id}/edit`)}
            onDisable={handleDisable}
          />
        ),
      },
    ],
    [handleDisable, navigate],
  );

  const handleExport = useTableExport(columns, filtered, 'coupons');

  if (isLoading) return <TablePageSkeleton />;

  if (isError) {
    return (
      <div className="text-center py-16 text-destructive text-sm font-semibold">
        {error?.message ?? 'Failed to load coupons'}
      </div>
    );
  }

  return (
    <PageShell
      title={title}
      description={description}
      addLabel={showCreate ? 'Create Coupon' : undefined}
      onAdd={showCreate ? () => navigate('/coupons/create') : undefined}
      searchValue={search}
      onSearch={setSearch}
      searchPlaceholder="Search by code…"
      filters={COUPON_FILTERS}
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
      {ConfirmDialogHost}
    </PageShell>
  );
}
