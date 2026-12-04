import { useCallback, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { PageShell } from '../../components/ui/PageShell';
import TablePageSkeleton from '../../components/ui/TablePageSkeleton';
import { useTableExport } from '../../hooks/useTableExport';
import { DataTable } from '../../components/ui/DataTable';
import DetailDrawer from '../../components/ui/DetailDrawer';
import { useTableState } from '../../hooks/useTableState';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import siteInquiriesService from '../../api/services/siteInquiries.service.js';
import { mapSiteInquiryRow } from '../../lib/mappers/siteInquiry.mapper.js';
import queryKeys from '../../lib/queryKeys.js';
import { useSiteInquiryDetail } from '../../hooks/queries/useSiteInquiries';
import { useUpdateSiteInquiryStatus } from '../../hooks/mutations/useSiteInquiryMutations';
import ErrorTraits from '../../lib/traits/error.traits';
import {
  INQUIRY_TYPE_FILTERS,
  StatusBadge,
  SummaryCell,
  PersonCell,
  RowActions,
  SiteInquiryDetailContent,
} from './_siteInquiriesData.jsx';

/**
 * @param {{
 *   title: string,
 *   description: string,
 *   apiStatus?: 'NEW'|'READ'|'ARCHIVED',
 *   apiType?: 'CONTACT'|'PROGRAM_APPLICATION',
 *   showTypeFilter?: boolean,
 *   emptyMessage?: string,
 * }} props
 */
export default function SiteInquiriesTablePage({
  title,
  description,
  apiStatus,
  apiType,
  showTypeFilter = true,
  emptyMessage = 'No inquiries found.',
}) {
  const [selectedId, setSelectedId] = useState(null);

  const apiFilters = useMemo(() => {
    const f = {};
    if (apiStatus) f.status = apiStatus;
    if (apiType) f.type = apiType;
    return f;
  }, [apiStatus, apiType]);

  const paginated = usePaginatedList({
    queryKey: queryKeys.siteInquiries.list({ ...apiFilters, mode: 'paginated' }),
    fetchPage: async ({ page, limit }) => {
      const { items, meta } = await siteInquiriesService.listSiteInquiries({
        ...apiFilters,
        page,
        limit,
        paginated: 'true',
        sortOrder: 'desc',
      });
      return { items: items.map(mapSiteInquiryRow).filter(Boolean), meta };
    },
  });

  const statusMutation = useUpdateSiteInquiryStatus();
  const { data: selectedDetail, refetch: refetchDetail } = useSiteInquiryDetail(selectedId, {
    enabled: Boolean(selectedId),
  });

  const pending = statusMutation.isPending;

  const { search, setSearch, filters, setFilter, resetFilters, filtered } = useTableState(
    paginated.items,
    ['name', 'email', 'phone', 'summary', 'subject', 'programTitle', 'message'],
    showTypeFilter ? { type: 'type' } : {},
  );

  const tableFilters = showTypeFilter ? INQUIRY_TYPE_FILTERS : [];

  const setStatus = useCallback(
    async (id, status, successMsg) => {
      try {
        await statusMutation.mutateAsync({ id, status });
        toast.success(successMsg);
        if (status === 'ARCHIVED') {
          setSelectedId((current) => (current === id ? null : current));
        } else {
          refetchDetail();
        }
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [statusMutation, refetchDetail],
  );

  const openInquiry = useCallback(
    (row) => {
      setSelectedId(row.id);
      if (row.statusRaw === 'NEW') {
        statusMutation.mutate({ id: row.id, status: 'READ' });
      }
    },
    [statusMutation],
  );

  const columns = useMemo(
    () => [
      {
        key: 'summary',
        label: 'Inquiry',
        sortable: true,
        width: 'w-[240px]',
        render: (_, row) => <SummaryCell summary={row.summary} type={row.type} />,
      },
      {
        key: 'name',
        label: 'From',
        sortable: true,
        width: 'w-[220px]',
        render: (_, row) => <PersonCell name={row.name} email={row.email} />,
      },
      {
        key: 'phone',
        label: 'Phone',
        sortable: false,
        width: 'w-[120px]',
        render: (v) => <span className="text-xs text-[var(--muted-foreground)]">{v || '—'}</span>,
      },
      {
        key: 'status',
        label: 'Status',
        sortable: true,
        width: 'w-[90px]',
        render: (v) => <StatusBadge value={v} />,
      },
      {
        key: 'submitted',
        label: 'Received',
        sortable: true,
        width: 'w-[150px]',
        render: (v) => <span className="text-xs text-[var(--muted-foreground)]">{v}</span>,
      },
      {
        key: '_actions',
        label: '',
        width: 'w-[48px]',
        render: (_, row) => (
          <RowActions
            row={row}
            onView={openInquiry}
            onMarkRead={(r) => setStatus(r.id, 'READ', 'Marked as read')}
            onArchive={(r) => setStatus(r.id, 'ARCHIVED', 'Inquiry archived')}
            onReopen={(r) => setStatus(r.id, 'NEW', 'Inquiry reopened')}
          />
        ),
      },
    ],
    [openInquiry, setStatus],
  );

  const handleExport = useTableExport(columns, filtered, 'site-inquiries');

  if (paginated.isLoading) return <TablePageSkeleton />;

  if (paginated.isError) {
    return (
      <div className="text-center py-16 text-destructive text-sm font-semibold">
        {paginated.error?.message ?? 'Failed to load inquiries'}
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
        searchPlaceholder="Search by name, email, subject, program…"
        filters={tableFilters}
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
        title={selectedDetail?.summary ?? 'Inquiry'}
        subtitle={
          selectedDetail ? `${selectedDetail.type} · ${selectedDetail.name}` : ''
        }
        width="max-w-xl"
      >
        <SiteInquiryDetailContent
          inquiry={selectedDetail}
          actions={{
            pending,
            onStatus: (status) => {
              if (!selectedId) return;
              const labels = {
                READ: 'Marked as read',
                ARCHIVED: 'Inquiry archived',
                NEW: 'Inquiry reopened',
              };
              setStatus(selectedId, status, labels[status] ?? 'Updated');
            },
          }}
        />
      </DetailDrawer>
    </>
  );
}
