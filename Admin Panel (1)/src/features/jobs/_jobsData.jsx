import { Eye, Users, Briefcase, Pencil } from 'lucide-react';
import { TableRowActionsMenu, TableRowActionItem } from '../../components/ui/TableRowActionsMenu';
import { JOB_TYPE_LABELS } from '../../lib/mappers/job.mapper.js';

import { buildCityFilterField } from '../../lib/reference/cityOptions';

export const JOB_STATUS = {
  active: { label: 'Active', cls: 'bg-emerald-500/10 text-emerald-600' },
  expired: { label: 'Expired', cls: 'bg-[var(--muted)] text-[var(--muted-foreground)]' },
  draft: { label: 'Draft', cls: 'bg-slate-500/10 text-slate-600' },
  closed: { label: 'Closed', cls: 'bg-amber-500/10 text-amber-600' },
};

export const APP_STATUS = {
  new: { label: 'New', cls: 'bg-emerald-500/10 text-emerald-600' },
  shortlisted: { label: 'Shortlisted', cls: 'bg-blue-500/10 text-blue-600' },
  rejected: { label: 'Rejected', cls: 'bg-destructive/10 text-destructive' },
  hired: { label: 'Hired', cls: 'bg-violet-500/10 text-violet-600' },
};

export function StatusBadge({ value, map = JOB_STATUS }) {
  const cfg = map[value] ?? { label: value, cls: 'bg-[var(--muted)] text-[var(--muted-foreground)]' };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

export function TitleCell({ title, company, type }) {
  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center flex-shrink-0">
        <Briefcase className="w-4 h-4 text-indigo-600" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-bold text-[var(--foreground)] truncate">{title}</p>
        <p className="text-[10px] text-[var(--muted-foreground)] truncate">
          {company} · {type}
        </p>
      </div>
    </div>
  );
}

export function RowActions({ row, onEdit, onViewApplications, onClose }) {
  const canClose = row?.statusRaw === 'ACTIVE' || row?.statusRaw === 'DRAFT';

  return (
    <div className="flex justify-end">
      <TableRowActionsMenu className="w-44">
        {onEdit && <TableRowActionItem icon={Pencil} label="Edit job" onClick={() => onEdit?.(row)} />}
        <TableRowActionItem icon={Users} label="Applications" onClick={() => onViewApplications?.(row)} />
        {canClose && onClose && (
          <TableRowActionItem icon={Eye} label="Close job" onClick={() => onClose?.(row)} />
        )}
      </TableRowActionsMenu>
    </div>
  );
}

export function buildJobColumns(handlers) {
  return [
    {
      key: 'title',
      label: 'Job',
      sortable: true,
      width: 'w-[260px]',
      render: (_, r) => <TitleCell title={r.title} company={r.company} type={r.type} />,
    },
    { key: 'university', label: 'University', sortable: true },
    { key: 'city', label: 'Location', sortable: true },
    {
      key: 'applications',
      label: 'Apps',
      sortable: true,
      width: 'w-[60px]',
      render: (v) => <span className="text-xs font-bold">{v}</span>,
    },
    {
      key: 'deadline',
      label: 'Deadline',
      sortable: true,
      width: 'w-[100px]',
      render: (v) => <span className="text-xs text-[var(--muted-foreground)]">{v}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      width: 'w-[90px]',
      render: (v) => <StatusBadge value={v} />,
    },
    {
      key: '_actions',
      label: '',
      width: 'w-[48px]',
      render: (_, r) => (
        <RowActions
          row={r}
          onEdit={handlers.onEdit}
          onViewApplications={handlers.onApplications}
          onClose={handlers.onClose}
        />
      ),
    },
  ];
}

/**
 * @param {Array<{ label: string, value: string }>} cityOptions
 */
export function buildJobFilters(cityOptions) {
  return [
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      options: Object.entries(JOB_STATUS).map(([value, { label }]) => ({ label, value })),
    },
    {
      key: 'type',
      label: 'Type',
      type: 'select',
      options: Object.values(JOB_TYPE_LABELS).map((t) => ({ label: t, value: t })),
    },
    buildCityFilterField(cityOptions),
  ];
}

export const APPLICATION_COLUMNS = [
  { key: 'applicant', label: 'Applicant', sortable: true },
  { key: 'jobTitle', label: 'Job', sortable: true, width: 'w-[220px]' },
  { key: 'university', label: 'University', sortable: true },
  {
    key: 'status',
    label: 'Status',
    sortable: true,
    width: 'w-[110px]',
    render: (v) => <StatusBadge value={v} map={APP_STATUS} />,
  },
  {
    key: 'applied',
    label: 'Applied',
    sortable: true,
    render: (v) => <span className="text-xs text-[var(--muted-foreground)]">{v}</span>,
  },
  {
    key: 'resumeUrl',
    label: 'CV',
    width: 'w-[72px]',
    render: (v) =>
      v ? (
        <a
          href={v}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-bold text-theme-500 hover:underline"
        >
          View
        </a>
      ) : (
        <span className="text-xs text-[var(--muted-foreground)]">—</span>
      ),
  },
];
