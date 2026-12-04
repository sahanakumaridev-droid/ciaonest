import { useState } from 'react';
import { Wallet, CalendarDays, History, Loader2, AlertCircle, CreditCard, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { useMyLedger, useMyLedgerPayments } from '../../hooks/queries/useLedger';
import { useSubmitLedgerPaymentProof } from '../../hooks/mutations/useLedgerMutations';
import { useThrottledSubmit } from '../../hooks/useThrottledSubmit';
import ErrorTraits from '../../lib/traits/error.traits.js';
import { cn } from '../../lib/utils';
import PayNowModal from './PayNowModal';
import PaymentProofDropzone from './PaymentProofDropzone';
import PaymentProofFileLink from '../../components/ledger/PaymentProofFileLink';

const STATUS_STYLES = {
  PAID: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
  PENDING: 'bg-slate-500/10 text-slate-600 border-slate-500/20',
  DUE_SOON: 'bg-amber-500/10 text-amber-700 border-amber-500/20',
  OVERDUE: 'bg-red-500/10 text-red-600 border-red-500/20',
};

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-PK', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatDaysLeft(ledger) {
  if (!ledger) return '';
  if (ledger.status === 'PAID') return 'Your current billing period is paid.';
  if (ledger.daysLeft < 0) {
    return `Payment is overdue by ${Math.abs(ledger.daysLeft)} day${Math.abs(ledger.daysLeft) === 1 ? '' : 's'}.`;
  }
  if (ledger.daysLeft === 0) return 'Payment is due today.';
  return `${ledger.daysLeft} day${ledger.daysLeft === 1 ? '' : 's'} until your next platform payment is due.`;
}

export default function LedgerPage() {
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [proofFile, setProofFile] = useState(null);
  const [proofError, setProofError] = useState('');

  const { data: ledger, isLoading, isError } = useMyLedger();
  const { data: payments = [], isLoading: paymentsLoading } = useMyLedgerPayments({
    enabled: Boolean(ledger),
  });
  const submitProofMutation = useSubmitLedgerPaymentProof();

  const needsPayment = ledger && ledger.status !== 'PAID';
  const hasPendingProof = Boolean(ledger?.pendingProof);

  const submitProof = useThrottledSubmit(async () => {
    if (!proofFile) {
      setProofError('Upload your invoice or payment proof before submitting');
      return;
    }
    setProofError('');
    try {
      await submitProofMutation.mutateAsync(proofFile);
      setProofFile(null);
      toast.success('Payment proof submitted — we will review it shortly');
    } catch (error) {
      toast.error(ErrorTraits.normalize(error).message);
    }
  }, 500);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24 text-[var(--muted-foreground)]">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    );
  }

  if (isError || !ledger) {
    return (
      <div className="max-w-lg mx-auto py-16 px-4 text-center">
        <AlertCircle className="w-10 h-10 text-[var(--muted-foreground)] mx-auto mb-4" />
        <h1 className="text-lg font-bold text-[var(--foreground)]">My Ledger</h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          You are not enrolled in the platform billing ledger yet. Contact CiaoNest if you believe this is an error.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:py-8 space-y-6 animate-fade-in">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-[var(--foreground)]">My Ledger</h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Your agreed platform payment and billing history with CiaoNest.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
          <div className="h-[3px] bg-theme-500" />
          <div className="p-5">
            <div className="flex items-center gap-2 text-[var(--muted-foreground)] mb-2">
              <Wallet className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-wider">Upcoming amount</span>
            </div>
            <p className="text-3xl font-black text-[var(--foreground)]">
              PKR {Number(ledger.agreedAmount).toLocaleString()}
            </p>
            <p className="text-xs text-[var(--muted-foreground)] mt-1">per month</p>
          </div>
        </div>

        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
          <div className="h-[3px] bg-navy-500" />
          <div className="p-5">
            <div className="flex items-center gap-2 text-[var(--muted-foreground)] mb-2">
              <CalendarDays className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-wider">Next due date</span>
            </div>
            <p className="text-xl font-bold text-[var(--foreground)]">{formatDate(ledger.nextDueDate)}</p>
            <span
              className={cn(
                'inline-flex mt-2 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border',
                STATUS_STYLES[ledger.status] ?? STATUS_STYLES.PENDING,
              )}
            >
              {String(ledger.status).replace('_', ' ')}
            </span>
            {/* {needsPayment && (
              <button
                type="button"
                onClick={() => setPayModalOpen(true)}
                className="mt-4 w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-theme-500 text-white text-xs font-bold hover:bg-theme-600 transition-colors"
              >
                <CreditCard className="w-4 h-4" />
                Pay now
              </button>
            )} */}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3 text-sm text-[var(--muted-foreground)]">
        {formatDaysLeft(ledger)}
      </div>

      {needsPayment && (
        <section className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
          <div className="h-[3px] bg-navy-500" />
          <div className="px-5 py-4 border-b border-[var(--border)]">
            <h2 className="text-sm font-bold text-[var(--foreground)]">Upload invoice / payment proof</h2>
            <p className="text-xs text-[var(--muted-foreground)] mt-1">
              Required after bank transfer — admin will verify before marking your payment as received.
            </p>
          </div>
          <div className="p-5 space-y-4">
            {hasPendingProof ? (
              <div className="flex items-start gap-3 rounded-lg border border-amber-500/30 bg-amber-500/8 px-4 py-3">
                <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[var(--foreground)]">Proof submitted — awaiting review</p>
                  <p className="text-xs text-[var(--muted-foreground)] mt-1">
                    Submitted {formatDate(ledger.pendingProof.submittedAt)}
                  </p>
                  <PaymentProofFileLink
                    proofUrl={ledger.pendingProof.proofUrl}
                    proofFileName={ledger.pendingProof.fileName}
                  />
                </div>
              </div>
            ) : (
              <>
                <PaymentProofDropzone
                  file={proofFile}
                  onChange={(file) => {
                    setProofFile(file);
                    if (file) setProofError('');
                  }}
                  error={proofError}
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={submitProof}
                    disabled={submitProofMutation.isPending}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-bold hover:opacity-90 disabled:opacity-50"
                  >
                    {submitProofMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                    Submit payment proof
                  </button>
                </div>
              </>
            )}
          </div>
        </section>
      )}

      <section className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
        <div className="h-[3px] bg-theme-500" />
        <div className="px-5 py-4 border-b border-[var(--border)] flex items-center gap-2">
          <History className="w-4 h-4 text-theme-500" />
          <h2 className="text-sm font-bold text-[var(--foreground)]">Payment history</h2>
        </div>
        <div className="p-5">
          {paymentsLoading ? (
            <p className="text-sm text-[var(--muted-foreground)]">Loading history…</p>
          ) : payments.length === 0 ? (
            <p className="text-sm text-[var(--muted-foreground)]">No payments recorded yet.</p>
          ) : (
            <ul className="divide-y divide-[var(--border)]">
              {payments.map((p) => (
                <li key={p.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-[var(--foreground)]">
                      PKR {Number(p.amount).toLocaleString()}
                    </p>
                    <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                      Period due: {formatDate(p.periodDueDate)}
                    </p>
                    <PaymentProofFileLink
                      proofUrl={p.proofUrl}
                      proofFileName={p.proofFileName}
                      notes={p.proofUrl ? null : p.notes}
                    />
                  </div>
                  <span className="text-xs text-[var(--muted-foreground)] shrink-0">
                    Paid {formatDate(p.paidAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <PayNowModal
        open={payModalOpen}
        onClose={() => setPayModalOpen(false)}
        amount={ledger.agreedAmount}
      />
    </div>
  );
}
