import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { DataTable } from '../../components/ui/DataTable';
import DetailDrawer from '../../components/ui/DetailDrawer';
import { usePropertiesReportQueue } from '../../hooks/queries/useProperties';
import { usePropertyDetail } from '../../hooks/queries/useProperties';
import {
  TitleCell,
  PropertyDetailContent,
} from './_propertiesData.jsx';

const columns = [
  {
    key: 'title',
    label: 'Listing',
    sortable: false,
    render: (_, r) => (
      <TitleCell title={r.title} type={r.type} area={r.area} city={r.city} />
    ),
  },
  {
    key: 'pendingReportCount',
    label: 'Pending',
    sortable: true,
    width: 'w-[80px]',
    render: (v) => <span className="text-xs font-bold text-orange-600">{v}</span>,
  },
  {
    key: 'reportCount',
    label: 'Verified',
    sortable: true,
    width: 'w-[80px]',
    render: (v) => <span className="text-xs font-bold">{v}/3</span>,
  },
  {
    key: 'landlord',
    label: 'Landlord',
    sortable: false,
    render: (v) => <span className="text-xs">{v}</span>,
  },
  {
    key: '_actions',
    label: '',
    width: 'w-[80px]',
    render: (_, r) => (
      <button
        type="button"
        onClick={() => r._onReview?.(r.id)}
        className="text-xs font-bold text-theme-500 hover:underline"
      >
        Review
      </button>
    ),
  },
];

export default function PropertiesReportReview() {
  const [selectedId, setSelectedId] = useState(null);
  const { data: queue = [], isLoading, isError, error } = usePropertiesReportQueue();
  const { data: selectedDetail } = usePropertyDetail(selectedId, { enabled: Boolean(selectedId) });

  const rows = queue.map((row) => ({
    ...row,
    _onReview: setSelectedId,
  }));

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="w-6 h-6 animate-spin text-[var(--muted-foreground)]" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center py-16 text-destructive text-sm font-semibold">
        {error?.message ?? 'Failed to load report queue'}
      </div>
    );
  }

  return (
    <>
      <div className="animate-fade-in space-y-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--foreground)]">Report review</h1>
          <p className="text-sm text-[var(--muted-foreground)] mt-1">
            Verify student reports before a listing is marked reported (3 verified reports required).
          </p>
        </div>
        <DataTable
          columns={columns}
          data={rows}
          rowKey="id"
          emptyMessage="No pending student reports."
        />
      </div>

      <DetailDrawer
        open={Boolean(selectedId)}
        onClose={() => setSelectedId(null)}
        title={selectedDetail?.title ?? 'Listing'}
        subtitle={selectedDetail ? `${selectedDetail.area}, ${selectedDetail.city}` : undefined}
        width="max-w-md"
      >
        <PropertyDetailContent property={selectedDetail} />
      </DetailDrawer>
    </>
  );
}
