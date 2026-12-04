import { useState } from 'react';
import { Phone, CheckCheck, MessageCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  TableRowActionsMenu,
  TableRowActionItem,
} from '../../components/ui/TableRowActionsMenu';
import { useUpdateLeadStatus } from '../../hooks/mutations/useLeadMutations';
import { useEngagementChat } from '../../hooks/useEngagementChat';
import ErrorTraits from '../../lib/traits/error.traits.js';

const channels = ['Message', 'WhatsApp', 'Phone', 'Saved', 'View'];
const statuses = ['new', 'contacted', 'closed'];

const STATUS_CFG = {
  new: 'bg-emerald-500/10 text-emerald-600',
  contacted: 'bg-blue-500/10 text-blue-600',
  closed: 'bg-[var(--muted)] text-[var(--muted-foreground)]',
};

export function StatusBadge({ value }) {
  return (
    <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${STATUS_CFG[value] ?? ''}`}>
      {value}
    </span>
  );
}

function LeadStudentCell({ row }) {
  const { startChat, openingId } = useEngagementChat();
  const canChat = Boolean(row.studentId);
  const isOpening = openingId === row.id;

  return (
    <div className="min-w-0">
      <p className="text-xs font-medium text-[var(--foreground)] truncate">{row.student}</p>
      {canChat ? (
        <button
          type="button"
          onClick={() => startChat(row)}
          disabled={isOpening}
          className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-theme-500 hover:text-theme-600 hover:underline disabled:opacity-60"
        >
          {isOpening ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <MessageCircle className="w-3 h-3" />
          )}
          Chat now
        </button>
      ) : (
        <p className="mt-0.5 text-[10px] text-[var(--muted-foreground)]">Guest — no chat</p>
      )}
    </div>
  );
}

export function LeadRowActions({ row }) {
  const [busy, setBusy] = useState(false);
  const updateMutation = useUpdateLeadStatus();
  const { startChat, openingId } = useEngagementChat();

  const setStatus = async (status) => {
    setBusy(true);
    try {
      const result = await updateMutation.mutateAsync({ id: row.id, status });
      toast.success(result.message ?? 'Engagement updated');
    } catch (error) {
      toast.error(ErrorTraits.normalize(error).message);
    } finally {
      setBusy(false);
    }
  };

  const isOpening = openingId === row.id;

  if (row.statusRaw === 'CLOSED') {
    return <span className="text-[10px] text-[var(--muted-foreground)]">Closed</span>;
  }

  return (
    <TableRowActionsMenu disabled={busy || isOpening} className="w-44">
      {row.studentId && (
        <TableRowActionItem
          icon={MessageCircle}
          label="Start chat"
          onClick={() => startChat(row)}
        />
      )}
      {row.statusRaw === 'NEW' && (
        <TableRowActionItem
          icon={Phone}
          label="Mark contacted"
          onClick={() => setStatus('CONTACTED')}
        />
      )}
      {row.statusRaw !== 'CLOSED' && (
        <TableRowActionItem
          icon={CheckCheck}
          label="Mark closed"
          onClick={() => setStatus('CLOSED')}
        />
      )}
    </TableRowActionsMenu>
  );
}

export const LEAD_COLUMNS = [
  {
    key: 'student',
    label: 'Student',
    sortable: true,
    width: 'w-[150px]',
    render: (_, r) => <LeadStudentCell row={r} />,
  },
  { key: 'property', label: 'Property', sortable: true, width: 'w-[180px]' },
  { key: 'channel', label: 'Channel', sortable: true },
  { key: 'status', label: 'Status', sortable: true,
    render: (v) => <StatusBadge value={v} /> },
  { key: 'date', label: 'Date', sortable: true, width: 'w-[100px]',
    render: (v) => <span className="text-xs text-[var(--muted-foreground)]">{v}</span> },
  { key: '_actions', label: '', width: 'w-[48px]',
    render: (_, r) => <LeadRowActions row={r} /> },
];

export const LEAD_FILTERS = [
  {
    key: 'status', label: 'Status', type: 'select',
    options: statuses.map((s) => ({ label: s.charAt(0).toUpperCase() + s.slice(1), value: s })),
  },
  {
    key: 'channel', label: 'Channel', type: 'select',
    options: channels.map((c) => ({ label: c, value: c })),
  },
];

export { channels, statuses };
