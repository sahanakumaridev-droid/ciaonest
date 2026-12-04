import { Eye, Pencil, Pin, Sparkles } from 'lucide-react';
import { TableRowActionsMenu, TableRowActionItem } from '../../components/ui/TableRowActionsMenu';
import { OPPORTUNITY_CATEGORY_LABELS } from '../../lib/mappers/opportunity.mapper.js';
import { buildCityFilterField } from '../../lib/reference/cityOptions';

export const OPPORTUNITY_STATUS = {
  active: { label: 'Active', cls: 'bg-emerald-500/10 text-emerald-600' },
  expired: { label: 'Expired', cls: 'bg-[var(--muted)] text-[var(--muted-foreground)]' },
  draft: { label: 'Draft', cls: 'bg-slate-500/10 text-slate-600' },
  archived: { label: 'Archived', cls: 'bg-amber-500/10 text-amber-600' },
};

export function StatusBadge({ value, map = OPPORTUNITY_STATUS }) {
  const cfg = map[value] ?? { label: value, cls: 'bg-[var(--muted)] text-[var(--muted-foreground)]' };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

export function TitleCell({ title, category, provider, isPinned }) {
  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center flex-shrink-0">
        <Sparkles className="w-4 h-4 text-violet-600" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-bold text-[var(--foreground)] truncate flex items-center gap-1">
          {title}
          {isPinned && <Pin className="w-3 h-3 text-amber-500 shrink-0" />}
        </p>
        <p className="text-[10px] text-[var(--muted-foreground)] truncate">
          {category} · {provider}
        </p>
      </div>
    </div>
  );
}

export function buildOpportunityColumns(handlers) {
  return [
    {
      key: 'title',
      label: 'Opportunity',
      sortable: true,
      width: 'w-[260px]',
      render: (_, r) => (
        <TitleCell
          title={r.title}
          category={r.category}
          provider={r.provider}
          isPinned={r.isPinned}
        />
      ),
    },
    { key: 'university', label: 'University', sortable: true },
    { key: 'city', label: 'City', sortable: true, width: 'w-[100px]' },
    {
      key: 'views',
      label: 'Views',
      sortable: true,
      width: 'w-[60px]',
      render: (v, r) => (
        <span className="text-[10px] text-[var(--muted-foreground)]">
          {v} / {r.clicks} / {r.downloads}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      width: 'w-[90px]',
      render: (v) => <StatusBadge value={v} />,
    },
    {
      key: 'expiresAt',
      label: 'Expires',
      sortable: true,
      width: 'w-[100px]',
      render: (v) => <span className="text-xs text-[var(--muted-foreground)]">{v}</span>,
    },
    {
      key: '_actions',
      label: '',
      width: 'w-[52px]',
      render: (_, row) => (
        <div className="flex justify-end">
          <TableRowActionsMenu className="w-40">
            {handlers.onEdit && (
              <TableRowActionItem icon={Pencil} label="Edit" onClick={() => handlers.onEdit(row)} />
            )}
            {handlers.onArchive && row.statusRaw !== 'ARCHIVED' && (
              <TableRowActionItem icon={Eye} label="Archive" onClick={() => handlers.onArchive(row)} />
            )}
          </TableRowActionsMenu>
        </div>
      ),
    },
  ];
}

export function buildOpportunityFilters(cityOptions = []) {
  return [
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      options: Object.entries(OPPORTUNITY_STATUS).map(([value, cfg]) => ({
        value,
        label: cfg.label,
      })),
    },
    {
      key: 'category',
      label: 'Category',
      type: 'select',
      options: Object.values(OPPORTUNITY_CATEGORY_LABELS).map((label) => ({
        value: label,
        label,
      })),
    },
    buildCityFilterField(cityOptions),
  ];
}
