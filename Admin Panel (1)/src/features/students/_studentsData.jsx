import { Eye, Ban, UserCheck } from 'lucide-react';
import { TableRowActionsMenu, TableRowActionItem } from '../../components/ui/TableRowActionsMenu';
import { buildCityFilterField } from '../../lib/reference/cityOptions';

export const STUDENT_STATUS = {
  active: { label: 'Active', cls: 'bg-emerald-500/10 text-emerald-600' },
  pending: { label: 'Pending', cls: 'bg-amber-500/10 text-amber-600' },
  suspended: { label: 'Suspended', cls: 'bg-destructive/10 text-destructive' },
};

export function StatusBadge({ value }) {
  const cfg = STUDENT_STATUS[value] ?? { label: value, cls: 'bg-[var(--muted)] text-[var(--muted-foreground)]' };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

export function AvatarCell({ name, email }) {
  const initials = name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
  const colors = ['bg-blue-500', 'bg-violet-500', 'bg-emerald-500', 'bg-amber-500', 'bg-pink-500', 'bg-teal-500'];
  const color = colors[name.charCodeAt(0) % colors.length];
  return (
    <div className="flex items-center gap-2.5">
      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 ${color}`}>
        {initials}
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

export function RowActions({ row, onView, onSuspend, onActivate }) {
  const canActivate = row?.statusRaw !== 'ACTIVE';
  const canSuspend = row?.statusRaw !== 'SUSPENDED';

  return (
    <div className="flex justify-end">
      <TableRowActionsMenu className="w-44">
        <TableRowActionItem icon={Eye} label="View profile" onClick={() => onView?.(row)} />
        {canActivate && (
          <TableRowActionItem icon={UserCheck} label="Activate" onClick={() => onActivate?.(row)} />
        )}
        {canSuspend && (
          <TableRowActionItem icon={Ban} label="Suspend" onClick={() => onSuspend?.(row)} danger />
        )}
      </TableRowActionsMenu>
    </div>
  );
}

/**
 * @param {Array<{ label: string, value: string }>} cityOptions
 */
export function buildStudentFilters(cityOptions) {
  return [
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Pending', value: 'pending' },
        { label: 'Suspended', value: 'suspended' },
      ],
    },
    buildCityFilterField(cityOptions),
  ];
}

/**
 * @param {object|null} student
 */
export function StudentDetailContent({ student }) {
  if (!student) return null;

  const rows = [
    ['Email', student.email || '—'],
    ['Phone', student.phone || '—'],
    ['University', student.university],
    ['City', student.city],
    ['Program', student.program ?? '—'],
    ['Year', student.yearOfStudy ?? '—'],
    ['Saved listings', String(student.saved ?? 0)],
    ['Leads / inquiries', String(student.inquiries ?? 0)],
    ['Joined', student.joined],
    ['Referral code', student.referralCode ?? '—'],
  ];

  if (student.budgetMin != null || student.budgetMax != null) {
    rows.push([
      'Budget (PKR)',
      `${student.budgetMin ?? '—'} – ${student.budgetMax ?? '—'}`,
    ]);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <AvatarCell name={student.name} email={student.email} />
        <StatusBadge value={student.status} />
      </div>
      <dl className="space-y-2.5">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 text-sm">
            <dt className="text-[var(--muted-foreground)] font-medium">{label}</dt>
            <dd className="text-[var(--foreground)] font-semibold text-right">{value}</dd>
          </div>
        ))}
      </dl>
      {student.preferredAreas?.length > 0 && (
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted-foreground)] mb-1.5">
            Preferred areas
          </p>
          <div className="flex flex-wrap gap-1.5">
            {student.preferredAreas.map((area) => (
              <span
                key={area}
                className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--muted)] text-[var(--foreground)]"
              >
                {area}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
