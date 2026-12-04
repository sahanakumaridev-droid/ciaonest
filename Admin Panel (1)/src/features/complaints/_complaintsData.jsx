import ComplaintResponseForm from './ComplaintResponseForm';
import { Eye, CheckCircle, XCircle, RefreshCw, MessageSquare, ExternalLink } from 'lucide-react';
import { TableRowActionsMenu, TableRowActionItem } from '../../components/ui/TableRowActionsMenu';
import { resolveMediaUrl } from '../../lib/mediaUrl.js';

import { buildCityFilterField } from '../../lib/reference/cityOptions';

export const COMPLAINT_STATUS = {
  pending: { label: 'Pending', cls: 'bg-amber-500/10 text-amber-600' },
  'under-review': { label: 'Under Review', cls: 'bg-violet-500/10 text-violet-600' },
  awaiting: { label: 'Awaiting Response', cls: 'bg-blue-500/10 text-blue-600' },
  resolved: { label: 'Resolved', cls: 'bg-emerald-500/10 text-emerald-600' },
  rejected: { label: 'Rejected', cls: 'bg-destructive/10 text-destructive' },
};

const PRIORITY = {
  high: { label: 'High', cls: 'bg-destructive/10 text-destructive' },
  medium: { label: 'Medium', cls: 'bg-amber-500/10 text-amber-600' },
  low: { label: 'Low', cls: 'bg-[var(--muted)] text-[var(--muted-foreground)]' },
};

const TYPE_COLORS = {
  Property: 'bg-violet-500/10 text-violet-600',
  Landlord: 'bg-blue-500/10 text-blue-600',
  Listing: 'bg-indigo-500/10 text-indigo-600',
  Platform: 'bg-teal-500/10 text-teal-600',
  Payment: 'bg-amber-500/10 text-amber-600',
  Safety: 'bg-destructive/10 text-destructive',
};

export function StatusBadge({ value }) {
  const cfg = COMPLAINT_STATUS[value] ?? { label: value, cls: 'bg-[var(--muted)] text-[var(--muted-foreground)]' };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

export function PriorityBadge({ value }) {
  const cfg = PRIORITY[value] ?? PRIORITY.low;
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

export function SubjectCell({ refNo, subject, type }) {
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-2 mb-0.5">
        <span className="text-[10px] font-black text-[var(--muted-foreground)]">{refNo}</span>
        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${TYPE_COLORS[type] ?? 'bg-[var(--muted)] text-[var(--muted-foreground)]'}`}>
          {type}
        </span>
      </div>
      <p className="text-xs font-semibold text-[var(--foreground)] truncate">{subject}</p>
    </div>
  );
}

export function PersonCell({ name }) {
  const initials = name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
  const colors = ['bg-blue-500', 'bg-violet-500', 'bg-emerald-500', 'bg-pink-500', 'bg-teal-500', 'bg-orange-500'];
  const color = colors[name.charCodeAt(0) % colors.length];
  return (
    <div className="flex items-center gap-2">
      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-[9px] font-bold flex-shrink-0 ${color}`}>
        {initials}
      </div>
      <span className="text-xs font-medium text-[var(--foreground)] truncate">{name}</span>
    </div>
  );
}

export function RowActions({ row, onView, onUnderReview, onResolve, onReject, onReopen }) {
  const status = row?.statusRaw;

  return (
    <div className="flex justify-end">
      <TableRowActionsMenu className="w-48">
        <TableRowActionItem icon={Eye} label="View details" onClick={() => onView?.(row)} />
        {status === 'PENDING' && onUnderReview && (
          <TableRowActionItem icon={Eye} label="Mark under review" onClick={() => onUnderReview?.(row)} positive />
        )}
        {['PENDING', 'UNDER_REVIEW', 'AWAITING_RESPONSE'].includes(status) && onResolve && (
          <TableRowActionItem icon={CheckCircle} label="Mark resolved" onClick={() => onResolve?.(row)} positive />
        )}
        {['PENDING', 'UNDER_REVIEW', 'AWAITING_RESPONSE'].includes(status) && onReject && (
          <TableRowActionItem icon={XCircle} label="Reject" onClick={() => onReject?.(row)} danger />
        )}
        {['RESOLVED', 'REJECTED'].includes(status) && onReopen && (
          <TableRowActionItem icon={RefreshCw} label="Reopen" onClick={() => onReopen?.(row)} />
        )}
      </TableRowActionsMenu>
    </div>
  );
}

export const BASE_COLS = [
  {
    key: 'subject',
    label: 'Subject',
    sortable: true,
    width: 'w-[280px]',
    render: (_, r) => <SubjectCell refNo={r.refNo} subject={r.subject} type={r.type} />,
  },
  {
    key: 'complainant',
    label: 'Complainant',
    sortable: true,
    width: 'w-[160px]',
    render: (v) => <PersonCell name={v} />,
  },
  {
    key: 'landlord',
    label: 'Against',
    sortable: true,
    width: 'w-[160px]',
    render: (v) => <PersonCell name={v} />,
  },
  { key: 'city', label: 'City', sortable: true },
  {
    key: 'priority',
    label: 'Priority',
    sortable: true,
    width: 'w-[90px]',
    render: (v) => <PriorityBadge value={v} />,
  },
  {
    key: 'responses',
    label: 'Replies',
    sortable: true,
    width: 'w-[70px]',
    render: (v) => <span className="text-xs font-bold">{v}</span>,
  },
  {
    key: 'submitted',
    label: 'Submitted',
    sortable: true,
    width: 'w-[110px]',
    render: (v) => <span className="text-xs text-[var(--muted-foreground)]">{v}</span>,
  },
];

/**
 * @param {Array<{ label: string, value: string }>} cityOptions
 */
export function buildComplaintFilters(cityOptions) {
  return [
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      options: Object.entries(COMPLAINT_STATUS).map(([value, { label }]) => ({ label, value })),
    },
    {
      key: 'type',
      label: 'Type',
      type: 'select',
      options: Object.keys(TYPE_COLORS).map((t) => ({ label: t, value: t })),
    },
    {
      key: 'priority',
      label: 'Priority',
      type: 'select',
      options: [
        { label: 'High', value: 'high' },
        { label: 'Medium', value: 'medium' },
        { label: 'Low', value: 'low' },
      ],
    },
    buildCityFilterField(cityOptions),
    { key: 'submittedFrom', label: 'From', type: 'date' },
    { key: 'submittedTo', label: 'To', type: 'date' },
  ];
}

/**
 * @param {object|null} complaint
 * @param {{ onStatus?: (status: string) => void, onSubmitResponse?: (body: string, isInternal: boolean) => void, pending?: boolean }} [actions]
 */
export function ComplaintDetailContent({ complaint, actions }) {
  if (!complaint) return null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge value={complaint.status} />
        <PriorityBadge value={complaint.priority} />
        <span className="text-[10px] font-black text-[var(--muted-foreground)]">{complaint.refNo}</span>
      </div>
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted-foreground)] mb-1">Subject</p>
        <p className="text-sm font-semibold text-[var(--foreground)]">{complaint.subject}</p>
      </div>
      {complaint.description && (
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted-foreground)] mb-1">Description</p>
          <p className="text-sm text-[var(--foreground)] leading-relaxed">{complaint.description}</p>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <p className="text-[10px] font-bold uppercase text-[var(--muted-foreground)]">Complainant</p>
          <p className="font-medium">{complaint.complainant}</p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase text-[var(--muted-foreground)]">Against</p>
          <p className="font-medium">{complaint.landlord}</p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase text-[var(--muted-foreground)]">Type</p>
          <p className="font-medium">{complaint.type}</p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase text-[var(--muted-foreground)]">City</p>
          <p className="font-medium">{complaint.city}</p>
        </div>
        {complaint.propertyTitle && (
          <div className="col-span-2">
            <p className="text-[10px] font-bold uppercase text-[var(--muted-foreground)]">Listing</p>
            <p className="font-medium">{complaint.propertyTitle}</p>
          </div>
        )}
      </div>
      {complaint.evidence?.length > 0 && (
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted-foreground)] mb-2">Evidence</p>
          <div className="flex flex-wrap gap-2">
            {complaint.evidence.map((e) => (
              <a
                key={e.id}
                href={resolveMediaUrl(e.url)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-theme-500 hover:underline"
              >
                <ExternalLink className="w-3 h-3" />
                Evidence
              </a>
            ))}
          </div>
        </div>
      )}
      {complaint.responses?.length > 0 && (
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted-foreground)] mb-2">Responses</p>
          <ul className="space-y-2">
            {complaint.responses.map((r) => (
              <li
                key={r.id}
                className={`text-xs rounded-lg px-3 py-2 border ${
                  r.isInternal
                    ? 'bg-amber-500/8 border-amber-500/20'
                    : 'bg-[var(--muted)]/40 border-[var(--border)]'
                }`}
              >
                <p className="font-bold text-[var(--foreground)]">
                  {r.authorName}
                  {r.isInternal && <span className="text-amber-600 ml-1">(internal)</span>}
                </p>
                <p className="text-[var(--muted-foreground)] mt-0.5">{r.body}</p>
                <p className="text-[10px] text-[var(--muted-foreground)] mt-1">{r.createdAt}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
      {actions?.onSubmitResponse && (
        <ComplaintResponseForm pending={actions.pending} onSubmit={actions.onSubmitResponse} />
      )}
      {actions?.onStatus && (
        <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--border)]">
          {complaint.statusRaw === 'PENDING' && (
            <button
              type="button"
              disabled={actions.pending}
              onClick={() => actions.onStatus('UNDER_REVIEW')}
              className="px-3 py-2 bg-violet-500 text-white text-xs font-bold rounded-lg disabled:opacity-60"
            >
              Under review
            </button>
          )}
          {['PENDING', 'UNDER_REVIEW', 'AWAITING_RESPONSE'].includes(complaint.statusRaw) && (
            <>
              <button
                type="button"
                disabled={actions.pending}
                onClick={() => actions.onStatus('RESOLVED')}
                className="px-3 py-2 bg-emerald-500 text-white text-xs font-bold rounded-lg disabled:opacity-60"
              >
                Resolve
              </button>
              <button
                type="button"
                disabled={actions.pending}
                onClick={() => actions.onStatus('REJECTED')}
                className="px-3 py-2 bg-destructive text-white text-xs font-bold rounded-lg disabled:opacity-60"
              >
                Reject
              </button>
            </>
          )}
          {['RESOLVED', 'REJECTED'].includes(complaint.statusRaw) && (
            <button
              type="button"
              disabled={actions.pending}
              onClick={() => actions.onStatus('PENDING')}
              className="px-3 py-2 border border-[var(--border)] text-xs font-bold rounded-lg disabled:opacity-60"
            >
              Reopen
            </button>
          )}
        </div>
      )}
    </div>
  );
}
