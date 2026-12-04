import { useMemo, useState } from 'react';
import { Loader2, Pencil } from 'lucide-react';
import { PageShell } from '../../components/ui/PageShell';
import { DataTable } from '../../components/ui/DataTable';
import { useTableState } from '../../hooks/useTableState';
import { useTableExport } from '../../hooks/useTableExport';
import { usePropertiesList } from '../../hooks/queries/useProperties';
import { cn } from '../../lib/utils';
import VacancyEditDialog from './VacancyEditDialog';
import { useVerificationGate } from '../../contexts/VerificationGateContext';
import { occupancyStatusUi } from '../../lib/occupancy';

function toVacancyRows(listings) {
  return listings.map((l) => ({
    ...l,
    occupied: l.totalRooms - l.availableRooms,
    occupancy: occupancyStatusUi(l.totalRooms, l.availableRooms),
  }));
}

export const VACANCY_COLUMNS = [
  { key: 'title', label: 'Property', sortable: true, width: 'w-[200px]',
    render: (_, r) => <span className="text-xs font-bold">{r.title}</span> },
  { key: 'totalRooms', label: 'Total', sortable: true, width: 'w-[60px]' },
  { key: 'occupied', label: 'Occupied', sortable: true, width: 'w-[80px]' },
  { key: 'availableRooms', label: 'Available', sortable: true, width: 'w-[80px]',
    render: (v) => <span className="text-xs font-black text-theme-500">{v}</span> },
  { key: 'occupancy', label: 'Status', sortable: false,
    exportValue: (r) => r.occupancy?.label ?? '',
    render: (_, r) => (
      <span className={cn('inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold', r.occupancy.cls)}>
        {r.occupancy.label}
      </span>
    ) },
  { key: 'updated', label: 'Updated', sortable: true,
    render: (v) => <span className="text-xs text-[var(--muted-foreground)]">{v}</span> },
  {
    key: '_actions',
    label: '',
    width: 'w-[72px]',
    render: (_, r) => <VacancyEditButton row={r} />,
  },
];

function VacancyEditButton({ row }) {
  const [open, setOpen] = useState(false);
  const { guardAction } = useVerificationGate();

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (guardAction()) setOpen(true);
        }}
        className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-bold text-theme-500 hover:bg-theme-500/10 rounded-lg transition-colors"
      >
        <Pencil className="w-3.5 h-3.5" />
        Edit
      </button>
      {open && <VacancyEditDialog row={row} onClose={() => setOpen(false)} />}
    </>
  );
}

export function VacancyTablePage({ title, description, data, emptyMessage, isLoading }) {
  const { search, setSearch, filtered } = useTableState(data, ['title', 'city', 'area']);
  const handleExport = useTableExport(VACANCY_COLUMNS, filtered, 'vacancy');

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-7 h-7 animate-spin text-[var(--muted-foreground)]" />
      </div>
    );
  }

  return (
    <PageShell
      title={title}
      description={description}
      searchValue={search}
      onSearch={setSearch}
      searchPlaceholder="Search properties…"
      onExport={handleExport}
    >
      <DataTable columns={VACANCY_COLUMNS} data={filtered} rowKey="id" emptyMessage={emptyMessage} />
    </PageShell>
  );
}

export function VacancyAll() {
  const { data: listings = [], isLoading } = usePropertiesList({ status: 'ACTIVE', paginated: 'false' });
  const vacancyData = useMemo(() => toVacancyRows(listings), [listings]);

  return (
    <VacancyTablePage
      title="Vacancy Overview"
      description="Update available rooms and occupancy status."
      data={vacancyData}
      isLoading={isLoading}
      emptyMessage="No active properties."
    />
  );
}

export function VacancyAlmostFull() {
  const { data: listings = [], isLoading } = usePropertiesList({ status: 'ACTIVE', paginated: 'false' });
  const vacancyData = useMemo(
    () => toVacancyRows(listings).filter((v) => v.occupancy.label === 'Almost full'),
    [listings],
  );

  return (
    <VacancyTablePage
      title="Almost Full"
      description="Small properties with few rooms left, or large ones with under 10% vacancy."
      data={vacancyData}
      isLoading={isLoading}
      emptyMessage="No properties almost full."
    />
  );
}

export function VacancyFull() {
  const { data: listings = [], isLoading } = usePropertiesList({ status: 'ACTIVE', paginated: 'false' });
  const vacancyData = useMemo(
    () => toVacancyRows(listings).filter((v) => v.occupancy.label === 'Fully occupied'),
    [listings],
  );

  return (
    <VacancyTablePage
      title="Fully Occupied"
      description="Properties with no available rooms."
      data={vacancyData}
      isLoading={isLoading}
      emptyMessage="No fully occupied properties."
    />
  );
}
