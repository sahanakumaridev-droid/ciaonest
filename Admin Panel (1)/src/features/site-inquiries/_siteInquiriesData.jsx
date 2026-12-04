import { Eye, Mail, Archive, RotateCcw } from 'lucide-react';
import { TableRowActionsMenu, TableRowActionItem } from '../../components/ui/TableRowActionsMenu';

export const INQUIRY_STATUS = {
  new: { label: 'New', cls: 'bg-theme-500/10 text-theme-600' },
  read: { label: 'Read', cls: 'bg-blue-500/10 text-blue-600' },
  archived: { label: 'Archived', cls: 'bg-[var(--muted)] text-[var(--muted-foreground)]' },
};

const TYPE_COLORS = {
  Contact: 'bg-teal-500/10 text-teal-600',
  'Program application': 'bg-violet-500/10 text-violet-600',
};

export function StatusBadge({ value }) {
  const cfg = INQUIRY_STATUS[value] ?? { label: value, cls: 'bg-[var(--muted)] text-[var(--muted-foreground)]' };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

export function TypeBadge({ value }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap ${
        TYPE_COLORS[value] ?? 'bg-[var(--muted)] text-[var(--muted-foreground)]'
      }`}
    >
      {value}
    </span>
  );
}

export function SummaryCell({ summary, type }) {
  return (
    <div className="min-w-0">
      <div className="mb-0.5">
        <TypeBadge value={type} />
      </div>
      <p className="text-xs font-semibold text-[var(--foreground)] truncate">{summary}</p>
    </div>
  );
}

export function PersonCell({ name, email }) {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const colors = ['bg-blue-500', 'bg-violet-500', 'bg-emerald-500', 'bg-pink-500', 'bg-teal-500'];
  const color = colors[name.charCodeAt(0) % colors.length];
  return (
    <div className="flex items-center gap-2 min-w-0">
      <div
        className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-[9px] font-bold shrink-0 ${color}`}
      >
        {initials}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-[var(--foreground)] truncate">{name}</p>
        <p className="text-[10px] text-[var(--muted-foreground)] truncate">{email}</p>
      </div>
    </div>
  );
}

export function RowActions({ row, onView, onMarkRead, onArchive, onReopen }) {
  const status = row?.statusRaw;

  return (
    <div className="flex justify-end">
      <TableRowActionsMenu className="min-w-[10rem]">
        <TableRowActionItem icon={Eye} label="View" onClick={() => onView(row)} />
        {status === 'NEW' && (
          <TableRowActionItem icon={Mail} label="Mark read" onClick={() => onMarkRead(row)} />
        )}
        {status !== 'ARCHIVED' && (
          <TableRowActionItem icon={Archive} label="Archive" onClick={() => onArchive(row)} />
        )}
        {status === 'ARCHIVED' && (
          <TableRowActionItem icon={RotateCcw} label="Reopen" onClick={() => onReopen(row)} />
        )}
      </TableRowActionsMenu>
    </div>
  );
}

export const INQUIRY_TYPE_FILTERS = [
  {
    key: 'type',
    label: 'Type',
    options: [
      { value: '', label: 'All types' },
      { value: 'Contact', label: 'Contact' },
      { value: 'Program application', label: 'Program application' },
    ],
  },
];

/**
 * @param {object|null} inquiry
 * @param {{ onStatus?: (status: string) => void, pending?: boolean }} [actions]
 */
export function SiteInquiryDetailContent({ inquiry, actions }) {
  if (!inquiry) return null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge value={inquiry.status} />
        <TypeBadge value={inquiry.type} />
        <span className="text-[10px] text-[var(--muted-foreground)]">{inquiry.submitted}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
        <div>
          <p className="text-[10px] font-bold uppercase text-[var(--muted-foreground)]">Name</p>
          <p className="font-medium">{inquiry.name}</p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase text-[var(--muted-foreground)]">Email</p>
          <a href={`mailto:${inquiry.email}`} className="font-medium text-theme-500 hover:underline break-all">
            {inquiry.email}
          </a>
        </div>
        {inquiry.phone && (
          <div>
            <p className="text-[10px] font-bold uppercase text-[var(--muted-foreground)]">Phone</p>
            <a href={`tel:${inquiry.phone}`} className="font-medium text-theme-500 hover:underline">
              {inquiry.phone}
            </a>
          </div>
        )}
        {inquiry.typeRaw === 'CONTACT' && inquiry.subject && (
          <div className="sm:col-span-2">
            <p className="text-[10px] font-bold uppercase text-[var(--muted-foreground)]">Subject</p>
            <p className="font-medium">{inquiry.subject}</p>
          </div>
        )}
        {inquiry.typeRaw === 'PROGRAM_APPLICATION' && (
          <>
            <div className="sm:col-span-2">
              <p className="text-[10px] font-bold uppercase text-[var(--muted-foreground)]">Program</p>
              <p className="font-medium">{inquiry.programTitle}</p>
            </div>
            {inquiry.userType && (
              <div>
                <p className="text-[10px] font-bold uppercase text-[var(--muted-foreground)]">Applicant role</p>
                <p className="font-medium">{inquiry.userType}</p>
              </div>
            )}
          </>
        )}
      </div>

      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted-foreground)] mb-1">Message</p>
        <p className="text-sm text-[var(--foreground)] leading-relaxed whitespace-pre-wrap rounded-lg border border-[var(--border)] bg-[var(--muted)]/30 px-3 py-3">
          {inquiry.message}
        </p>
      </div>

      {actions?.onStatus && (
        <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--border)]">
          {inquiry.statusRaw === 'NEW' && (
            <button
              type="button"
              disabled={actions.pending}
              onClick={() => actions.onStatus('READ')}
              className="px-3 py-2 text-xs font-bold rounded-lg bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-60"
            >
              Mark as read
            </button>
          )}
          {inquiry.statusRaw !== 'ARCHIVED' && (
            <button
              type="button"
              disabled={actions.pending}
              onClick={() => actions.onStatus('ARCHIVED')}
              className="px-3 py-2 text-xs font-bold rounded-lg border border-[var(--border)] hover:bg-[var(--muted)] disabled:opacity-60"
            >
              Archive
            </button>
          )}
          {inquiry.statusRaw === 'ARCHIVED' && (
            <button
              type="button"
              disabled={actions.pending}
              onClick={() => actions.onStatus('NEW')}
              className="px-3 py-2 text-xs font-bold rounded-lg border border-[var(--border)] hover:bg-[var(--muted)] disabled:opacity-60"
            >
              Reopen as new
            </button>
          )}
        </div>
      )}
    </div>
  );
}
