import { useState } from 'react';
import { Calendar, CheckCircle, Home, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import {
  TableRowActionsMenu,
  TableRowActionItem,
} from '../../components/ui/TableRowActionsMenu';
import { useUpdateBooking } from '../../hooks/mutations/useBookingMutations';
import ErrorTraits from '../../lib/traits/error.traits.js';
import MarkBookedDialog from './MarkBookedDialog';

const STATUS_CFG = {
  'inquiry-sent': 'bg-emerald-500/10 text-emerald-600',
  'viewing-scheduled': 'bg-blue-500/10 text-blue-600',
  'viewing-completed': 'bg-navy-500/10 text-navy-600',
  booked: 'bg-emerald-500/10 text-emerald-700',
  cancelled: 'bg-[var(--muted)] text-[var(--muted-foreground)]',
};

export function BookingStatusBadge({ row }) {
  const key = row.status;
  const cfg = STATUS_CFG[key] ?? 'bg-[var(--muted)] text-[var(--muted-foreground)]';
  return (
    <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${cfg}`}>
      {row.statusLabel}
      {row.statusRaw === 'BOOKED' && row.roomsBooked != null && (
        <span className="ml-1 opacity-80">· {row.roomsBookedLabel}</span>
      )}
    </span>
  );
}

export function BookingRowActions({ row }) {
  const [busy, setBusy] = useState(false);
  const [markBookedOpen, setMarkBookedOpen] = useState(false);
  const updateMutation = useUpdateBooking();

  const updateStatus = async (status) => {
    setBusy(true);
    try {
      const result = await updateMutation.mutateAsync({ id: row.id, payload: { status } });
      toast.success(result.message ?? 'Booking updated');
    } catch (error) {
      toast.error(ErrorTraits.normalize(error).message);
    } finally {
      setBusy(false);
    }
  };

  if (row.statusRaw === 'CANCELLED' || row.statusRaw === 'BOOKED') {
    return null;
  }

  if (row.statusRaw === 'VIEWING_COMPLETED') {
    return (
      <>
        <TableRowActionsMenu disabled={busy} className="w-48">
          <TableRowActionItem
            icon={Home}
            label="Mark booked"
            onClick={() => setMarkBookedOpen(true)}
          />
        </TableRowActionsMenu>
        {markBookedOpen && (
          <MarkBookedDialog row={row} onClose={() => setMarkBookedOpen(false)} />
        )}
      </>
    );
  }

  return (
    <TableRowActionsMenu disabled={busy} className="w-48">
      {row.statusRaw === 'INQUIRY_SENT' && (
        <TableRowActionItem
          icon={Calendar}
          label="Schedule viewing"
          onClick={() => updateStatus('VIEWING_SCHEDULED')}
        />
      )}
      {row.statusRaw === 'VIEWING_SCHEDULED' && (
        <TableRowActionItem
          icon={CheckCircle}
          label="Mark completed"
          onClick={() => updateStatus('VIEWING_COMPLETED')}
        />
      )}
      <TableRowActionItem
        icon={XCircle}
        label="Cancel booking"
        danger
        onClick={() => updateStatus('CANCELLED')}
      />
    </TableRowActionsMenu>
  );
}

export const BOOKING_COLUMNS = [
  { key: 'student', label: 'Student', sortable: true },
  { key: 'property', label: 'Property', sortable: true, width: 'w-[180px]' },
  { key: 'statusLabel', label: 'Status', sortable: true,
    render: (_, r) => <BookingStatusBadge row={r} /> },
  { key: 'scheduledLabel', label: 'Scheduled', sortable: false, width: 'w-[140px]',
    render: (v) => <span className="text-xs text-[var(--muted-foreground)]">{v}</span> },
  { key: 'date', label: 'Received', sortable: true, width: 'w-[100px]',
    render: (v) => <span className="text-xs text-[var(--muted-foreground)]">{v}</span> },
  { key: '_actions', label: '', width: 'w-[48px]',
    render: (_, r) => <BookingRowActions row={r} /> },
];

export const BOOKING_FILTERS = [
  {
    key: 'status', label: 'Status', type: 'select',
    options: [
      { label: 'Inquiry sent', value: 'inquiry-sent' },
      { label: 'Viewing scheduled', value: 'viewing-scheduled' },
      { label: 'Viewing completed', value: 'viewing-completed' },
      { label: 'Booked', value: 'booked' },
      { label: 'Cancelled', value: 'cancelled' },
    ],
  },
];
