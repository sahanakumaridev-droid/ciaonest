import { useState } from 'react';
import { Eye, Edit, BarChart2, Archive, Send, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  TableRowActionsMenu,
  TableRowActionItem,
  TableRowActionSeparator,
} from '../../components/ui/TableRowActionsMenu';
import {
  useSubmitProperty,
  useArchiveProperty,
  useDeleteProperty,
} from '../../hooks/mutations/usePropertyMutations';
import ErrorTraits from '../../lib/traits/error.traits.js';
import { publicSiteUrl } from '../../lib/publicEnv.js';

const cities = ['Islamabad', 'Rawalpindi', 'Lahore', 'Karachi', 'Faisalabad', 'Multan', 'Peshawar', 'Quetta'];
const types = ['Hostel', 'Shared Room', 'Private Room', 'Apartment', 'Portion'];

export const LISTING_STATUS = {
  draft: { label: 'Draft', cls: 'bg-slate-500/10 text-slate-600' },
  pending: { label: 'Pending', cls: 'bg-amber-500/10 text-amber-600' },
  active: { label: 'Active', cls: 'bg-emerald-500/10 text-emerald-600' },
  reported: { label: 'Reported', cls: 'bg-orange-500/10 text-orange-600' },
  rejected: { label: 'Rejected', cls: 'bg-destructive/10 text-destructive' },
  archived: { label: 'Archived', cls: 'bg-[var(--muted)] text-[var(--muted-foreground)]' },
  featured: { label: 'Featured', cls: 'bg-theme-500/10 text-theme-600' },
};

export function StatusBadge({ value }) {
  const key = typeof value === 'string' ? value.toLowerCase() : value;
  const cfg = LISTING_STATUS[key] ?? { label: value, cls: 'bg-[var(--muted)] text-[var(--muted-foreground)]' };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

export function TitleCell({ title, type, area, city }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-8 h-8 rounded-lg bg-navy-500/10 flex items-center justify-center flex-shrink-0 text-navy-500 text-[10px] font-black">
        {type?.slice(0, 2).toUpperCase()}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-bold text-[var(--foreground)] truncate">{title}</p>
        <p className="text-[10px] text-[var(--muted-foreground)] truncate">{area}, {city}</p>
      </div>
    </div>
  );
}

export function RowActions({ row }) {
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const submitMutation = useSubmitProperty();
  const archiveMutation = useArchiveProperty();
  const deleteMutation = useDeleteProperty();

  const runAction = async (fn, successMsg) => {
    setBusy(true);
    try {
      const result = await fn();
      toast.success(result?.message ?? successMsg);
    } catch (error) {
      toast.error(ErrorTraits.normalize(error).message);
    } finally {
      setBusy(false);
    }
  };

  const publicUrl = row.slug
    ? `${publicSiteUrl()}/properties/${row.slug}`
    : null;

  return (
    <TableRowActionsMenu disabled={busy} className="w-48">
      {publicUrl && (
        <TableRowActionItem
          icon={Eye}
          label="View on site"
          onClick={() => window.open(publicUrl, '_blank', 'noopener')}
        />
      )}
      <TableRowActionItem
        icon={Edit}
        label="Edit listing"
        onClick={() => navigate(`/listings/${row.id}/edit`)}
      />
      <TableRowActionItem
        icon={BarChart2}
        label="Analytics"
        positive
        onClick={() => navigate(`/listings/${row.id}/analytics`)}
      />
      {(row.status === 'draft' || row.statusRaw === 'DRAFT') && (
        <TableRowActionItem
          icon={Send}
          label="Submit for review"
          positive
          onClick={() => runAction(() => submitMutation.mutateAsync(row.id), 'Submitted for review')}
        />
      )}
      {row.status !== 'archived' && row.statusRaw !== 'ARCHIVED' && (
        <TableRowActionItem
          icon={Archive}
          label="Archive"
          onClick={() => runAction(() => archiveMutation.mutateAsync(row.id), 'Listing archived')}
        />
      )}
      <TableRowActionSeparator />
      <TableRowActionItem
        icon={Trash2}
        label="Delete"
        danger
        onClick={() => {
          if (!window.confirm('Delete this listing permanently?')) return;
          runAction(() => deleteMutation.mutateAsync(row.id), 'Listing deleted');
        }}
      />
    </TableRowActionsMenu>
  );
}

export const LISTING_FILTERS = [
  {
    key: 'status', label: 'Status', type: 'select',
    options: Object.entries(LISTING_STATUS).map(([v, { label }]) => ({ label, value: v })),
  },
  {
    key: 'type', label: 'Type', type: 'select',
    options: types.map((t) => ({ label: t, value: t })),
  },
  {
    key: 'city', label: 'City', type: 'select',
    options: cities.map((c) => ({ label: c, value: c })),
  },
  { key: 'submittedFrom', label: 'Updated From', type: 'date' },
  { key: 'submittedTo', label: 'Updated To', type: 'date' },
];

export const LISTING_COLUMNS = [
  { key: 'title', label: 'Listing', sortable: true, width: 'w-[240px]',
    render: (_, r) => <TitleCell title={r.title} type={r.type} area={r.area} city={r.city} /> },
  { key: 'type', label: 'Type', sortable: true },
  { key: 'city', label: 'City', sortable: true },
  { key: 'rentFormatted', label: 'Rent/mo', sortable: false,
    render: (v) => <span className="text-xs font-semibold">{v}</span> },
  { key: 'availableRooms', label: 'Avail.', sortable: true, width: 'w-[60px]',
    exportValue: (r) => `${r.availableRooms ?? 0}/${r.totalRooms ?? 0}`,
    render: (v, r) => <span className="text-xs font-bold">{v}/{r.totalRooms}</span> },
  { key: 'views', label: 'Views', sortable: true, width: 'w-[70px]' },
  { key: 'leads', label: 'Engagement', sortable: true, width: 'w-[88px]' },
  { key: 'updated', label: 'Updated', sortable: true, width: 'w-[100px]',
    render: (v) => <span className="text-xs text-[var(--muted-foreground)]">{v}</span> },
  { key: 'status', label: 'Status', sortable: true, width: 'w-[90px]',
    render: (v) => <StatusBadge value={v} /> },
  { key: '_actions', label: '', width: 'w-[48px]',
    render: (_, r) => <RowActions row={r} /> },
];
