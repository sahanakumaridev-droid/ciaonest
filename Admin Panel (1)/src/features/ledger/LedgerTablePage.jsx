import { useCallback, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { toast } from 'sonner';
import { History, CheckCircle2, X, Loader2, FileCheck, AlertCircle } from 'lucide-react';
import { PageShell } from '../../components/ui/PageShell';
import TablePageSkeleton from '../../components/ui/TablePageSkeleton';
import { DataTable } from '../../components/ui/DataTable';
import DetailDrawer from '../../components/ui/DetailDrawer';
import { useTableState } from '../../hooks/useTableState';
import { useTableExport } from '../../hooks/useTableExport';
import { useLedgerList, useLedgerPayments, useEligibleLandlordsForLedger, usePendingLedgerProofs } from '../../hooks/queries/useLedger';
import {
  useCreateLedgerEntry,
  useRecordLedgerPayment,
  useDeactivateLedgerEntry,
} from '../../hooks/mutations/useLedgerMutations';
import ErrorTraits from '../../lib/traits/error.traits';
import { useConfirmAction } from '../../hooks/useConfirmAction';
import PaymentProofReviewModal from './PaymentProofReviewModal';
import PaymentProofFileLink from '../../components/ledger/PaymentProofFileLink';

const STATUS_FILTERS = [
  {
    key: 'status',
    label: 'Status',
    options: [
      { value: '', label: 'All' },
      { value: 'PAID', label: 'Paid' },
      { value: 'PENDING', label: 'Pending' },
      { value: 'DUE_SOON', label: 'Due soon' },
      { value: 'OVERDUE', label: 'Overdue' },
    ],
  },
];

const STATUS_STYLES = {
  PAID: 'bg-emerald-500/10 text-emerald-700',
  PENDING: 'bg-slate-500/10 text-slate-700',
  DUE_SOON: 'bg-amber-500/10 text-amber-800',
  OVERDUE: 'bg-red-500/10 text-red-700',
};

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-PK', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatDaysLeft(row) {
  if (row.status === 'PAID') return 'Current period paid';
  if (row.daysLeft < 0) return `Overdue by ${Math.abs(row.daysLeft)} day${Math.abs(row.daysLeft) === 1 ? '' : 's'}`;
  if (row.daysLeft === 0) return 'Due today';
  return `${row.daysLeft} day${row.daysLeft === 1 ? '' : 's'} left`;
}

function ModalShell({ open, onClose, title, children }) {
  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/40" onClick={onClose}>
      <div
        className="w-full max-w-md bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
          <h3 className="text-sm font-bold text-[var(--foreground)]">{title}</h3>
          <button type="button" onClick={onClose} className="p-1 rounded-md hover:bg-[var(--muted)]">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

export default function LedgerTablePage() {
  const { confirm, ConfirmDialogHost } = useConfirmAction();
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [paymentTarget, setPaymentTarget] = useState(null);
  const [historyId, setHistoryId] = useState(null);
  const [reviewProof, setReviewProof] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');

  const { data: rows = [], isLoading, isError, error } = useLedgerList(
    statusFilter ? { status: statusFilter } : {},
  );
  const { data: eligible = [] } = useEligibleLandlordsForLedger({ enabled: enrollOpen });
  const { data: payments = [], isLoading: paymentsLoading } = useLedgerPayments(historyId, {
    enabled: Boolean(historyId),
  });
  const { data: pendingProofs = [] } = usePendingLedgerProofs();

  const createMutation = useCreateLedgerEntry();
  const paymentMutation = useRecordLedgerPayment();
  const deactivateMutation = useDeactivateLedgerEntry();

  const [enrollForm, setEnrollForm] = useState({
    landlordId: '',
    agreedAmount: '',
    nextDueDate: '',
    notes: '',
  });
  const [paymentNotes, setPaymentNotes] = useState('');

  const { search, setSearch, filtered } = useTableState(
    rows,
    ['landlordName', 'landlordEmail', 'status'],
    {},
  );

  const tableRows = useMemo(
    () =>
      filtered.map((row) => ({
        ...row,
        landlordName: row.landlord?.fullName ?? row.landlord?.businessName ?? '—',
        landlordEmail: row.landlord?.email ?? '—',
      })),
    [filtered],
  );

  const historyRow = useMemo(
    () => tableRows.find((r) => r.id === historyId) ?? null,
    [tableRows, historyId],
  );

  const handleEnroll = async (e) => {
    e.preventDefault();
    if (!enrollForm.landlordId || !enrollForm.agreedAmount || !enrollForm.nextDueDate) {
      toast.error('Landlord, amount, and due date are required');
      return;
    }
    try {
      await createMutation.mutateAsync({
        landlordId: Number(enrollForm.landlordId),
        agreedAmount: Number(enrollForm.agreedAmount),
        nextDueDate: enrollForm.nextDueDate,
        notes: enrollForm.notes || null,
      });
      toast.success('Landlord added to ledger');
      setEnrollOpen(false);
      setEnrollForm({ landlordId: '', agreedAmount: '', nextDueDate: '', notes: '' });
    } catch (err) {
      toast.error(ErrorTraits.normalize(err).message);
    }
  };

  const handlePaymentReceived = async () => {
    if (!paymentTarget) return;
    try {
      await paymentMutation.mutateAsync({
        id: paymentTarget.id,
        notes: paymentNotes || null,
      });
      toast.success('Payment recorded — next due date advanced');
      setPaymentTarget(null);
      setPaymentNotes('');
    } catch (err) {
      toast.error(ErrorTraits.normalize(err).message);
    }
  };

  const handleRemove = useCallback(
    async (row) => {
      const ok = await confirm({
        title: 'Remove from ledger?',
        description: `${row.landlordName} will no longer appear in the active ledger.`,
        confirmLabel: 'Remove',
        variant: 'danger',
      });
      if (!ok) return;
      try {
        await deactivateMutation.mutateAsync(row.id);
        toast.success('Removed from ledger');
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    },
    [confirm, deactivateMutation],
  );

  const columns = useMemo(
    () => [
      {
        key: 'landlordName',
        label: 'Landlord',
        sortable: true,
        width: 'w-[200px]',
        exportValue: (row) =>
          [row.landlordName, row.landlordEmail].filter(Boolean).join(' · '),
        render: (_, row) => (
          <div className="min-w-0">
            <p className="text-xs font-bold truncate">{row.landlordName}</p>
            <p className="text-[10px] text-[var(--muted-foreground)] truncate">{row.landlordEmail}</p>
          </div>
        ),
      },
      {
        key: 'agreedAmount',
        label: 'Agreed (PKR)',
        sortable: true,
        width: 'w-[110px]',
        exportValue: (row) => Number(row.agreedAmount ?? 0).toLocaleString(),
        render: (v) => <span className="text-xs font-bold">{Number(v).toLocaleString()}</span>,
      },
      {
        key: 'nextDueDate',
        label: 'Next due',
        sortable: true,
        width: 'w-[110px]',
        exportValue: (row) => formatDate(row.nextDueDate),
        render: (v) => <span className="text-xs">{formatDate(v)}</span>,
      },
      {
        key: 'daysLeft',
        label: 'Time left',
        sortable: true,
        width: 'w-[130px]',
        exportValue: (row) => formatDaysLeft(row),
        render: (_, row) => <span className="text-xs font-medium">{formatDaysLeft(row)}</span>,
      },
      {
        key: 'status',
        label: 'Status',
        sortable: true,
        width: 'w-[120px]',
        exportValue: (row) =>
          [
            String(row.status ?? '').replace('_', ' '),
            row.pendingProof ? 'Proof submitted' : null,
          ]
            .filter(Boolean)
            .join(' · '),
        render: (v, row) => (
          <div className="flex flex-col gap-1 items-start">
            <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${STATUS_STYLES[v] ?? ''}`}>
              {String(v).replace('_', ' ')}
            </span>
            {row.pendingProof && (
              <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-500/15 text-amber-800">
                Proof submitted
              </span>
            )}
          </div>
        ),
      },
      {
        key: 'proof',
        label: 'Proof',
        width: 'w-[100px]',
        exportValue: (row) => (row.pendingProof ? 'Pending review' : '—'),
        render: (_, row) => (
          row.pendingProof ? (
            <button
              type="button"
              onClick={() => setReviewProof({
                ...row.pendingProof,
                agreedAmount: row.agreedAmount,
                landlord: row.landlord,
              })}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold uppercase bg-amber-500/15 text-amber-800 hover:bg-amber-500/25"
            >
              <FileCheck className="w-3 h-3" />
              Review
            </button>
          ) : (
            <span className="text-[10px] text-[var(--muted-foreground)]">—</span>
          )
        ),
      },
      {
        key: '_actions',
        label: '',
        width: 'w-[180px]',
        render: (_, row) => (
          <div className="flex items-center gap-1">
            {row.status !== 'PAID' && (
              <button
                type="button"
                onClick={() => setPaymentTarget(row)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold uppercase bg-theme-500/10 text-theme-500 hover:bg-theme-500/20"
              >
                <CheckCircle2 className="w-3 h-3" />
                Paid
              </button>
            )}
            <button
              type="button"
              onClick={() => setHistoryId(row.id)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold uppercase text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
            >
              <History className="w-3 h-3" />
              History
            </button>
            <button
              type="button"
              onClick={() => handleRemove(row)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold uppercase text-red-600 hover:bg-red-500/10"
            >
              Remove
            </button>
          </div>
        ),
      },
    ],
    [handleRemove],
  );

  const handleExport = useTableExport(columns, tableRows, 'ledger');

  if (isLoading) return <TablePageSkeleton />;

  if (isError) {
    return (
      <div className="p-6 text-sm text-red-600">
        {ErrorTraits.normalize(error).message}
      </div>
    );
  }

  return (
    <>
      <PageShell
        title="Landlord Ledger"
        description="Track agreed platform payments, due dates, and payment history for verified landlords."
        addLabel="Add landlord"
        onAdd={() => setEnrollOpen(true)}
        searchValue={search}
        onSearch={setSearch}
        searchPlaceholder="Search landlords…"
        filters={STATUS_FILTERS.map((f) => ({
          key: f.key,
          label: f.label,
          type: 'select',
          options: f.options,
        }))}
        filterValues={{ status: statusFilter }}
        onFilterChange={(key, value) => key === 'status' && setStatusFilter(value)}
        onFilterReset={() => setStatusFilter('')}
        onExport={handleExport}
      >
        {pendingProofs.length > 0 && (
          <div className="mb-4 flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/8 px-4 py-3">
            <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[var(--foreground)]">
                {pendingProofs.length} payment proof{pendingProofs.length === 1 ? '' : 's'} awaiting review
              </p>
              <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                Use the Review button in the table to open the invoice and approve or reject.
              </p>
            </div>
          </div>
        )}
        <DataTable
          columns={columns}
          data={tableRows}
          emptyMessage="No landlords enrolled in the ledger yet."
        />
      </PageShell>

      <ModalShell open={enrollOpen} onClose={() => setEnrollOpen(false)} title="Add verified landlord">
        <form onSubmit={handleEnroll} className="space-y-4">
          <label className="block text-xs font-semibold">
            Landlord
            <select
              value={enrollForm.landlordId}
              onChange={(e) => setEnrollForm((f) => ({ ...f, landlordId: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm"
              required
            >
              <option value="">Select verified landlord…</option>
              {eligible.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.fullName ?? l.businessName} ({l.email})
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs font-semibold">
            Agreed amount (PKR / month)
            <input
              type="number"
              min="1"
              step="1"
              value={enrollForm.agreedAmount}
              onChange={(e) => setEnrollForm((f) => ({ ...f, agreedAmount: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm"
              required
            />
          </label>
          <label className="block text-xs font-semibold">
            First due date
            <input
              type="date"
              value={enrollForm.nextDueDate}
              onChange={(e) => setEnrollForm((f) => ({ ...f, nextDueDate: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm"
              required
            />
          </label>
          <label className="block text-xs font-semibold">
            Notes (optional)
            <textarea
              value={enrollForm.notes}
              onChange={(e) => setEnrollForm((f) => ({ ...f, notes: e.target.value }))}
              rows={2}
              className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm"
            />
          </label>
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-theme-500 text-white text-sm font-semibold disabled:opacity-60"
          >
            {createMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
            Add to ledger
          </button>
        </form>
      </ModalShell>

      <ModalShell
        open={Boolean(paymentTarget)}
        onClose={() => setPaymentTarget(null)}
        title="Record payment received"
      >
        {paymentTarget && (
          <div className="space-y-4">
            <p className="text-sm text-[var(--muted-foreground)]">
              Confirm payment from <strong>{paymentTarget.landlordName}</strong> for{' '}
              <strong>PKR {Number(paymentTarget.agreedAmount).toLocaleString()}</strong> due on{' '}
              <strong>{formatDate(paymentTarget.nextDueDate)}</strong>. The next due date will move forward one month.
            </p>
            <label className="block text-xs font-semibold">
              Notes (optional)
              <textarea
                value={paymentNotes}
                onChange={(e) => setPaymentNotes(e.target.value)}
                rows={2}
                className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm"
              />
            </label>
            <button
              type="button"
              onClick={handlePaymentReceived}
              disabled={paymentMutation.isPending}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 text-white text-sm font-semibold disabled:opacity-60"
            >
              {paymentMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Payment received
            </button>
          </div>
        )}
      </ModalShell>

      <DetailDrawer
        open={Boolean(historyId)}
        onClose={() => setHistoryId(null)}
        title={historyRow ? `Payment history — ${historyRow.landlordName}` : 'Payment history'}
      >
        {paymentsLoading ? (
          <p className="text-sm text-[var(--muted-foreground)]">Loading…</p>
        ) : payments.length === 0 ? (
          <p className="text-sm text-[var(--muted-foreground)]">No payments recorded yet.</p>
        ) : (
          <ul className="space-y-3">
            {payments.map((p) => (
              <li key={p.id} className="rounded-lg border border-[var(--border)] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold">PKR {Number(p.amount).toLocaleString()}</span>
                  <span className="text-[10px] text-[var(--muted-foreground)]">{formatDate(p.paidAt)}</span>
                </div>
                <p className="text-xs text-[var(--muted-foreground)] mt-1">
                  Period due: {formatDate(p.periodDueDate)}
                </p>
                <PaymentProofFileLink
                  proofUrl={p.proofUrl}
                  proofFileName={p.proofFileName}
                  notes={p.proofUrl ? null : p.notes}
                />
              </li>
            ))}
          </ul>
        )}
      </DetailDrawer>

      <PaymentProofReviewModal
        open={Boolean(reviewProof)}
        onClose={() => setReviewProof(null)}
        proof={reviewProof}
        landlordName={reviewProof?.landlord?.fullName ?? reviewProof?.landlord?.email}
        agreedAmount={reviewProof?.agreedAmount}
      />

      {ConfirmDialogHost}
    </>
  );
}
