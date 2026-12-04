import { Ban, Tag, Pencil } from 'lucide-react';
import { TableRowActionsMenu, TableRowActionItem } from '../../components/ui/TableRowActionsMenu';

export const COUPON_STATUS = {
  active: { label: 'Active', cls: 'bg-emerald-500/10 text-emerald-600' },
  expired: { label: 'Expired', cls: 'bg-[var(--muted)] text-[var(--muted-foreground)]' },
  disabled: { label: 'Disabled', cls: 'bg-amber-500/10 text-amber-600' },
};

export const COUPON_TYPES = {
  flat: { label: 'Flat (PKR)' },
  percentage: { label: 'Percentage' },
  university: { label: 'University' },
};

export function StatusBadge({ value }) {
  const cfg = COUPON_STATUS[value] ?? { label: value, cls: 'bg-[var(--muted)] text-[var(--muted-foreground)]' };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

export function CodeCell({ code, type }) {
  return (
    <div className="flex items-center gap-2">
      <div className="w-8 h-8 rounded-lg bg-theme-500/10 flex items-center justify-center">
        <Tag className="w-4 h-4 text-theme-500" />
      </div>
      <div>
        <p className="text-xs font-black text-[var(--foreground)] font-mono">{code}</p>
        <p className="text-[10px] text-[var(--muted-foreground)]">{COUPON_TYPES[type]?.label ?? type}</p>
      </div>
    </div>
  );
}

export function RowActions({ row, onEdit, onDisable }) {
  const canDisable = row?.statusRaw === 'ACTIVE';
  const hasActions = onEdit || (canDisable && onDisable);

  if (!hasActions) return null;

  return (
    <div className="flex justify-end">
      <TableRowActionsMenu className="w-40">
        {onEdit && <TableRowActionItem icon={Pencil} label="Edit" onClick={() => onEdit(row)} />}
        {canDisable && onDisable && (
          <TableRowActionItem icon={Ban} label="Disable" onClick={() => onDisable(row)} danger />
        )}
      </TableRowActionsMenu>
    </div>
  );
}

export const COUPON_COLUMNS = [
  {
    key: 'code',
    label: 'Coupon',
    sortable: true,
    width: 'w-[180px]',
    render: (_, r) => <CodeCell code={r.code} type={r.type} />,
  },
  { key: 'discount', label: 'Discount', sortable: true },
  { key: 'university', label: 'Scope', sortable: true },
  {
    key: 'used',
    label: 'Usage',
    sortable: false,
    width: 'w-[100px]',
    render: (v, r) => (
      <span className="text-xs font-bold">
        {v} / {r.usageLimit}
      </span>
    ),
  },
  {
    key: 'expiry',
    label: 'Expires',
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
];

export const COUPON_FILTERS = [
  {
    key: 'status',
    label: 'Status',
    type: 'select',
    options: Object.entries(COUPON_STATUS).map(([value, { label }]) => ({ label, value })),
  },
  {
    key: 'type',
    label: 'Type',
    type: 'select',
    options: Object.entries(COUPON_TYPES).map(([value, { label }]) => ({ label, value })),
  },
];
