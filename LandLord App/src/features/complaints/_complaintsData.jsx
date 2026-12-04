import { COMPLAINT_STATUS_LABELS } from '../../lib/mappers/complaint.mapper';

export const COMPLAINT_STATUS_CFG = {
  pending: { label: COMPLAINT_STATUS_LABELS.PENDING, cls: 'bg-slate-500/10 text-slate-600' },
  awaiting: { label: COMPLAINT_STATUS_LABELS.AWAITING_RESPONSE, cls: 'bg-orange-500/10 text-orange-600' },
  'under-review': { label: COMPLAINT_STATUS_LABELS.UNDER_REVIEW, cls: 'bg-violet-500/10 text-violet-600' },
  resolved: { label: COMPLAINT_STATUS_LABELS.RESOLVED, cls: 'bg-emerald-500/10 text-emerald-600' },
  rejected: { label: COMPLAINT_STATUS_LABELS.REJECTED, cls: 'bg-destructive/10 text-destructive' },
};

export const COMPLAINT_COLUMNS = [
  {
    key: 'refNo',
    label: 'Ref',
    sortable: true,
    width: 'w-[90px]',
    render: (v) => <span className="text-xs font-bold">{v}</span>,
  },
  { key: 'subject', label: 'Subject', sortable: true, width: 'w-[220px]' },
  { key: 'property', label: 'Property', sortable: true },
  {
    key: 'status',
    label: 'Status',
    sortable: true,
    exportValue: (r) =>
      COMPLAINT_STATUS_CFG[r.status]?.label ?? r.statusLabel ?? r.status ?? '',
    render: (_, r) => {
      const c = COMPLAINT_STATUS_CFG[r.status] ?? { label: r.statusLabel, cls: '' };
      return <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${c.cls}`}>{c.label}</span>;
    },
  },
  {
    key: 'date',
    label: 'Date',
    sortable: true,
    render: (v) => <span className="text-xs text-[var(--muted-foreground)]">{v}</span>,
  },
  {
    key: '_actions',
    label: '',
    width: 'w-[72px]',
    render: (_, r) => (
      <button
        type="button"
        data-complaint-open={r.id}
        className="text-[10px] font-bold text-theme-500 hover:underline"
      >
        View
      </button>
    ),
  },
];

/** Status groups for sidebar tabs */
export const COMPLAINT_TAB_STATUSES = {
  awaiting: ['PENDING', 'AWAITING_RESPONSE'],
  underReview: ['UNDER_REVIEW'],
  resolved: ['RESOLVED'],
};
