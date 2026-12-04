import { useMemo } from 'react';
import { useVerificationGate } from '../../contexts/VerificationGateContext';
import { Loader2, AlertCircle } from 'lucide-react';
import { PageShell } from '../../components/ui/PageShell';
import { DataTable } from '../../components/ui/DataTable';
import { useTableState } from '../../hooks/useTableState';
import { useTableExport } from '../../hooks/useTableExport';
import { usePropertiesList } from '../../hooks/queries/useProperties';
import { UI_TO_PROPERTY_TYPE } from '../../lib/mappers/property.mapper';
import {
  LISTING_COLUMNS,
  LISTING_FILTERS,
} from './_listingsData.jsx';

/**
 * @param {object} props
 * @param {string} props.title
 * @param {string} props.description
 * @param {string} [props.statusFilter] - API status e.g. DRAFT, PENDING
 * @param {string} [props.emptyMessage]
 * @param {boolean} [props.showAdd]
 * @param {boolean} [props.lockStatusFilter]
 */
export default function ListingsTablePage({
  title,
  description,
  statusFilter,
  emptyMessage = 'No listings match your search.',
  showAdd = true,
  lockStatusFilter = false,
}) {
  const { navigateIfVerified } = useVerificationGate();

  const apiFilters = useMemo(() => {
    const f = { paginated: 'false' };
    if (statusFilter) f.status = statusFilter;
    return f;
  }, [statusFilter]);

  const { data: listings = [], isLoading, isError, error } = usePropertiesList(apiFilters);

  const { search, setSearch, filters, setFilter, resetFilters, filtered } =
    useTableState(listings, ['title', 'city', 'area', 'type'], {
      status: 'status',
      type: 'type',
      city: 'city',
      submittedFrom: '__dateFrom_updated',
      submittedTo: '__dateTo_updated',
    });

  const displayFilters = lockStatusFilter
    ? LISTING_FILTERS.filter((f) => f.key !== 'status')
    : LISTING_FILTERS;

  const handleExport = useTableExport(LISTING_COLUMNS, filtered, 'listings');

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
        <p className="text-sm font-semibold">{error?.message ?? 'Failed to load listings'}</p>
      </div>
    );
  }

  return (
    <PageShell
      title={title}
      description={description}
      addLabel={showAdd ? 'Create Listing' : null}
      onAdd={() => navigateIfVerified('/listings/create')}
      searchValue={search}
      onSearch={setSearch}
      searchPlaceholder="Search by title, city, type…"
      filters={displayFilters}
      filterValues={filters}
      onFilterChange={(key, value) => {
        if (key === 'type' && value) {
          const apiType = UI_TO_PROPERTY_TYPE[value];
          setFilter(key, apiType ? value : value);
          return;
        }
        setFilter(key, value);
      }}
      onFilterReset={resetFilters}
      onExport={handleExport}
    >
      <DataTable columns={LISTING_COLUMNS} data={filtered} rowKey="id" emptyMessage={emptyMessage} />
    </PageShell>
  );
}
