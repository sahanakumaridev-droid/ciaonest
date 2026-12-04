// ─── Shared UI helpers for the Properties module ─────────────────────────────
import { useState } from 'react';
import { toast } from 'sonner';
import {
  Eye,
  CheckCircle,
  XCircle,
  Star,
  Archive,
  Trash2,
  Flag,
  Loader2,
} from 'lucide-react';
import {
  useVerifyPropertyReport,
  useDismissPendingPropertyReport,
} from '../../hooks/mutations/usePropertyMutations';
import ErrorTraits from '../../lib/traits/error.traits';
import PropertyMediaGallery from '../../components/ui/PropertyMediaGallery';
import {
  TableRowActionsMenu,
  TableRowActionItem,
  TableRowActionSeparator,
} from '../../components/ui/TableRowActionsMenu';
import { PROPERTY_TYPE_LABELS } from '../../lib/mappers/property.mapper.js';

import { buildCityFilterField } from '../../lib/reference/cityOptions';

export const PROPERTY_STATUS = {
  active: { label: 'Active', cls: 'bg-emerald-500/10 text-emerald-600' },
  pending: { label: 'Pending', cls: 'bg-amber-500/10 text-amber-600' },
  rejected: { label: 'Rejected', cls: 'bg-destructive/10 text-destructive' },
  archived: { label: 'Archived', cls: 'bg-[var(--muted)] text-[var(--muted-foreground)]' },
  featured: { label: 'Featured', cls: 'bg-violet-500/10 text-violet-600' },
  reported: { label: 'Reported', cls: 'bg-orange-500/10 text-orange-600' },
  draft: { label: 'Draft', cls: 'bg-[var(--muted)] text-[var(--muted-foreground)]' },
};

export function StatusBadge({ value }) {
  const cfg = PROPERTY_STATUS[value] ?? { label: value, cls: 'bg-[var(--muted)] text-[var(--muted-foreground)]' };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

export function TitleCell({ title, type, area, city, featured }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center flex-shrink-0 text-violet-600 text-[10px] font-black">
        {type?.slice(0, 2).toUpperCase()}
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="text-xs font-bold text-[var(--foreground)] truncate">{title}</p>
          {featured && <Star className="w-3 h-3 text-amber-500 flex-shrink-0 fill-amber-500" />}
        </div>
        <p className="text-[10px] text-[var(--muted-foreground)] truncate">
          {area}, {city}
        </p>
      </div>
    </div>
  );
}

export function LandlordCell({ name }) {
  const initials = name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
  const colors = ['bg-blue-500', 'bg-teal-500', 'bg-indigo-500', 'bg-pink-500', 'bg-orange-500'];
  const color = colors[name.charCodeAt(0) % colors.length];
  return (
    <div className="flex items-center gap-2">
      <div
        className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-[9px] font-bold flex-shrink-0 ${color}`}
      >
        {initials}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-[var(--foreground)] truncate">{name}</p>
      </div>
    </div>
  );
}

export function RowActions({
  row,
  onView,
  onApprove,
  onReject,
  onFeature,
  onUnfeature,
  onArchive,
  onDismissReport,
  onDelete,
  showApprove,
  showFeature,
  showUnfeature,
  showArchive,
  showDismissReport,
  showDelete,
}) {
  const canApprove = showApprove && row?.statusRaw === 'PENDING';
  const canReject = row?.statusRaw === 'PENDING';
  const canFeature = showFeature && row?.statusRaw === 'ACTIVE' && !row?.isFeatured;
  const canUnfeature = showUnfeature && row?.isFeatured;
  const canArchive = showArchive && row?.statusRaw !== 'ARCHIVED';
  const canDismiss = showDismissReport && row?.statusRaw === 'REPORTED';
  const canDelete = showDelete;

  return (
    <div className="flex justify-end">
      <TableRowActionsMenu className="w-48">
        <TableRowActionItem icon={Eye} label="View listing" onClick={() => onView?.(row)} />
        {canApprove && (
          <TableRowActionItem icon={CheckCircle} label="Approve" onClick={() => onApprove?.(row)} positive />
        )}
        {canReject && onReject && (
          <TableRowActionItem icon={XCircle} label="Reject" onClick={() => onReject?.(row)} danger />
        )}
        {canDismiss && (
          <TableRowActionItem
            icon={CheckCircle}
            label="Dismiss report"
            onClick={() => onDismissReport?.(row)}
            positive
          />
        )}
        {canFeature && (
          <TableRowActionItem icon={Star} label="Mark featured" onClick={() => onFeature?.(row)} positive />
        )}
        {canUnfeature && (
          <TableRowActionItem icon={Star} label="Remove featured" onClick={() => onUnfeature?.(row)} />
        )}
        {canArchive && (
          <TableRowActionItem icon={Archive} label="Archive" onClick={() => onArchive?.(row)} />
        )}
        {canDelete && (
          <>
            <TableRowActionSeparator />
            <TableRowActionItem icon={Trash2} label="Delete" onClick={() => onDelete?.(row)} danger />
          </>
        )}
      </TableRowActionsMenu>
    </div>
  );
}

/**
 * @param {Array<{ label: string, value: string }>} cityOptions
 */
export function buildPropertyFilters(cityOptions) {
  return [
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      options: Object.entries(PROPERTY_STATUS).map(([value, { label }]) => ({ label, value })),
    },
    {
      key: 'type',
      label: 'Type',
      type: 'select',
      options: Object.values(PROPERTY_TYPE_LABELS).map((t) => ({ label: t, value: t })),
    },
    buildCityFilterField(cityOptions),
    { key: 'submittedFrom', label: 'Submitted From', type: 'date' },
    { key: 'submittedTo', label: 'Submitted To', type: 'date' },
  ];
}

/**
 * @param {Array<{ label: string, value: string }>} cityOptions
 */
export function buildReportFilters(cityOptions) {
  return [buildCityFilterField(cityOptions)];
}

/**
 * @param {{ property: object|null, onUpdated?: () => void }} props
 */
export function PendingReportsPanel({ property, onUpdated }) {
  const [busyId, setBusyId] = useState(null);
  const verifyMutation = useVerifyPropertyReport();
  const dismissMutation = useDismissPendingPropertyReport();
  const pending = property?.pendingReports ?? [];

  if (!pending.length) return null;

  const run = async (fn, successMsg) => {
    try {
      await fn();
      toast.success(successMsg);
      onUpdated?.();
    } catch (error) {
      toast.error(ErrorTraits.normalize(error).message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="rounded-xl border border-orange-500/25 bg-orange-500/5 p-3 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-bold text-orange-700 uppercase tracking-wider">
          Pending student reports
        </p>
        <span className="text-[10px] font-semibold text-orange-600">
          {property.reportCount ?? 0}/3 verified
        </span>
      </div>
      <ul className="space-y-2">
        {pending.map((report) => {
          const key = `${report.studentId}`;
          const isBusy = busyId === key;
          return (
            <li
              key={key}
              className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-3 space-y-2"
            >
              <p className="text-xs text-[var(--muted-foreground)]">
                Student #{report.studentId}
                {report.reportedAt
                  ? ` · ${new Date(report.reportedAt).toLocaleDateString('en-PK')}`
                  : ''}
              </p>
              <p className="text-sm text-[var(--foreground)] leading-snug">{report.reason}</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => {
                    setBusyId(key);
                    run(
                      () => verifyMutation.mutateAsync({
                        id: property.id,
                        studentId: report.studentId,
                      }),
                      'Report verified',
                    );
                  }}
                  className="px-3 py-1.5 text-[11px] font-bold rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 disabled:opacity-60 inline-flex items-center gap-1"
                >
                  {isBusy && verifyMutation.isPending ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : null}
                  Verify
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => {
                    setBusyId(key);
                    run(
                      () => dismissMutation.mutateAsync({
                        id: property.id,
                        studentId: report.studentId,
                      }),
                      'Report dismissed',
                    );
                  }}
                  className="px-3 py-1.5 text-[11px] font-bold rounded-lg border border-[var(--border)] hover:bg-[var(--muted)] disabled:opacity-60"
                >
                  Dismiss
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="text-[10px] text-[var(--muted-foreground)]">
        Listing is marked reported only after 3 verified reports.
      </p>
    </div>
  );
}

/**
 * @param {object|null} property
 */
export function PropertyDetailContent({ property }) {
  if (!property) return null;

  const rows = [
    ['Landlord', property.landlord || '—'],
    ['Email', property.landlordEmail || '—'],
    ['Phone', property.landlordPhone || '—'],
    ['Type', property.type],
    ['City', `${property.area}, ${property.city}`],
    ['Rent / month', property.rentFormatted],
    ['Rooms', `${property.availableRooms} / ${property.bedrooms} available`],
    ['Views', String(property.views ?? 0)],
    ['Saves', String(property.saves ?? 0)],
    ['Leads', String(property.leads ?? 0)],
    ['Submitted', property.submitted],
  ];

  if (property.approvedAt && property.approvedAt !== '—') {
    rows.push(['Approved', property.approvedAt]);
  }

  return (
    <div className="space-y-4">
      <PropertyMediaGallery
        media={property.media}
        coverImage={property.coverImage}
        title={property.title}
      />
      <div className="flex items-start gap-3 flex-wrap">
        <TitleCell
          title={property.title}
          type={property.type}
          area={property.area}
          city={property.city}
          featured={property.featured}
        />
        <StatusBadge value={property.status} />
      </div>
      <dl className="space-y-2.5">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 text-sm">
            <dt className="text-[var(--muted-foreground)] font-medium shrink-0">{label}</dt>
            <dd className="text-[var(--foreground)] font-semibold text-right min-w-0 break-all">
              {label === 'Email' && value !== '—' ? (
                <a href={`mailto:${value}`} className="text-theme-500 hover:underline">
                  {value}
                </a>
              ) : label === 'Phone' && value !== '—' ? (
                <a href={`tel:${value.replace(/\s/g, '')}`} className="text-theme-500 hover:underline">
                  {value}
                </a>
              ) : (
                value
              )}
            </dd>
          </div>
        ))}
      </dl>
      <PendingReportsPanel property={property} />
      {property.reportReason && (
        <p className="text-xs text-orange-700 font-medium rounded-lg bg-orange-500/10 px-3 py-2 flex items-start gap-2">
          <Flag className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
          {property.reportReason}
        </p>
      )}
      {property.rejectionReason && property.statusRaw === 'REJECTED' && (
        <p className="text-xs text-destructive font-medium rounded-lg bg-destructive/10 px-3 py-2">
          Rejection: {property.rejectionReason}
        </p>
      )}
      {property.description && (
        <p className="text-xs text-[var(--muted-foreground)] leading-relaxed line-clamp-4">{property.description}</p>
      )}
    </div>
  );
}
