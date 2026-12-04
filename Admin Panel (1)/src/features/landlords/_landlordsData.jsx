// ─── Shared UI helpers for the Landlords module ─────────────────────────────
import { Eye, BadgeCheck, Ban, XCircle, ExternalLink, Trash2 } from 'lucide-react';
import {
  TableRowActionsMenu,
  TableRowActionItem,
  TableRowActionSeparator,
} from '../../components/ui/TableRowActionsMenu';

export const LANDLORD_STATUS = {
  verified: { label: 'Verified', cls: 'bg-emerald-500/10 text-emerald-600' },
  pending: { label: 'Pending', cls: 'bg-amber-500/10 text-amber-600' },
  rejected: { label: 'Rejected', cls: 'bg-destructive/10 text-destructive' },
  suspended: { label: 'Suspended', cls: 'bg-orange-500/10 text-orange-600' },
};

export const CNIC_STATUS = {
  approved: { label: 'Approved', cls: 'bg-emerald-500/10 text-emerald-600' },
  pending: { label: 'Pending', cls: 'bg-amber-500/10 text-amber-600' },
  rejected: { label: 'Rejected', cls: 'bg-destructive/10 text-destructive' },
};

import { buildCityFilterField } from '../../lib/reference/cityOptions';

// ─── Badge renderer ───────────────────────────────────────────────────────────
export function StatusBadge({ value, map = LANDLORD_STATUS }) {
  const cfg = map[value] ?? { label: value, cls: 'bg-[var(--muted)] text-[var(--muted-foreground)]' };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

// ─── Avatar cell ──────────────────────────────────────────────────────────────
export function AvatarCell({ name, email, badge }) {
  const initials = name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
  const colors = ['bg-blue-500', 'bg-violet-500', 'bg-emerald-500', 'bg-amber-500', 'bg-pink-500', 'bg-teal-500', 'bg-indigo-500'];
  const color = colors[name.charCodeAt(0) % colors.length];
  return (
    <div className="flex items-center gap-2.5">
      <div className="relative flex-shrink-0">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${color}`}>
          {initials}
        </div>
        {badge && (
          <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-[var(--card)] flex items-center justify-center">
            <BadgeCheck className="w-2 h-2 text-white" />
          </span>
        )}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-bold text-[var(--foreground)] truncate">{name}</p>
        {email ? (
          <p className="text-[10px] text-[var(--muted-foreground)] truncate">{email}</p>
        ) : null}
      </div>
    </div>
  );
}

// ─── Document chip ────────────────────────────────────────────────────────────
export function DocChip({ url, label }) {
  if (!url) return <span className="text-[10px] text-[var(--muted-foreground)]">—</span>;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border border-[var(--border)] bg-[var(--muted)] text-[10px] font-medium text-[var(--muted-foreground)] hover:text-theme-500 hover:border-theme-500/30 transition-colors"
    >
      <ExternalLink className="w-3 h-3 flex-shrink-0" />
      {label ?? 'View'}
    </a>
  );
}

// ─── Row actions ──────────────────────────────────────────────────────────────
export function RowActions({ row, onView, onApprove, onReject, onSuspend, onActivate, onDelete, showApprove }) {
  const canApprove = showApprove && row?.statusRaw === 'PENDING';
  const canActivate = row?.userStatus !== 'ACTIVE';
  const canSuspend = row?.userStatus !== 'SUSPENDED';

  return (
    <div className="flex justify-end">
      <TableRowActionsMenu className="w-48">
        <TableRowActionItem icon={Eye} label="View profile" onClick={() => onView?.(row)} />
        {canApprove && (
          <TableRowActionItem
            icon={BadgeCheck}
            label="Approve verification"
            onClick={() => onApprove?.(row)}
            positive
          />
        )}
        {canApprove && onReject && (
          <TableRowActionItem
            icon={XCircle}
            label="Request resubmit"
            onClick={() => onReject?.(row)}
            danger
          />
        )}
        {canActivate && onActivate && (
          <TableRowActionItem
            icon={BadgeCheck}
            label="Activate account"
            onClick={() => onActivate?.(row)}
            positive
          />
        )}
        {canSuspend && onSuspend && (
          <TableRowActionItem icon={Ban} label="Suspend account" onClick={() => onSuspend?.(row)} danger />
        )}
        {onDelete && (
          <>
            <TableRowActionSeparator />
            <TableRowActionItem
              icon={Trash2}
              label="Delete permanently"
              onClick={() => onDelete?.(row)}
              danger
            />
          </>
        )}
      </TableRowActionsMenu>
    </div>
  );
}

// ─── Filter definitions ───────────────────────────────────────────────────────
/**
 * @param {Array<{ label: string, value: string }>} cityOptions
 */
export function buildLandlordFilters(cityOptions) {
  return [
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      options: [
        { label: 'Verified', value: 'verified' },
        { label: 'Pending', value: 'pending' },
        { label: 'Rejected', value: 'rejected' },
        { label: 'Suspended', value: 'suspended' },
      ],
    },
    buildCityFilterField(cityOptions),
    { key: 'joinedFrom', label: 'Joined From', type: 'date' },
    { key: 'joinedTo', label: 'Joined To', type: 'date' },
  ];
}

export const CNIC_FILTERS = [
  {
    key: 'cnicStatus',
    label: 'CNIC Status',
    type: 'select',
    options: [
      { label: 'Pending', value: 'pending' },
      { label: 'Approved', value: 'approved' },
      { label: 'Rejected', value: 'rejected' },
    ],
  },
];

/**
 * @param {object|null} landlord
 */
export function LandlordDetailContent({ landlord }) {
  if (!landlord) return null;

  const rows = [
    ['Email', landlord.email || '—'],
    ['Phone', landlord.phone || '—'],
    ['Business', landlord.businessName ?? '—'],
    ['City', landlord.city],
    ['CNIC', landlord.cnicNumber ?? '—'],
    ['Listings', String(landlord.listings ?? 0)],
    ['Joined', landlord.joined],
    ['Verified', landlord.verifiedAt ?? '—'],
    ['Account', landlord.userStatus ?? '—'],
  ];

  const docs = [
    { label: landlord.cnicFrontLabel ?? 'CNIC front', url: landlord.cnicFrontUrl },
    { label: landlord.cnicBackLabel ?? 'CNIC back', url: landlord.cnicBackUrl },
    { label: landlord.propertyProofLabel ?? 'Ownership proof', url: landlord.ownershipProofUrl },
  ].filter((d) => d.url);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <AvatarCell name={landlord.name} email={landlord.email} badge={landlord.badge} />
        <StatusBadge value={landlord.status} />
        {landlord.cnicStatus && <StatusBadge value={landlord.cnicStatus} map={CNIC_STATUS} />}
      </div>
      <dl className="space-y-2.5">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 text-sm">
            <dt className="text-[var(--muted-foreground)] font-medium">{label}</dt>
            <dd className="text-[var(--foreground)] font-semibold text-right">{value}</dd>
          </div>
        ))}
      </dl>
      {landlord.rejectionReason && (
        <p className="text-xs text-destructive font-medium rounded-lg bg-destructive/10 px-3 py-2">
          Resubmit reason: {landlord.rejectionReason}
        </p>
      )}
      {docs.length > 0 && (
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted-foreground)] mb-2">
            Documents
          </p>
          <div className="flex flex-wrap gap-2">
            {docs.map((d) => (
              <DocChip key={d.label} url={d.url} label={d.label} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
