import { useState } from 'react';
import { createPortal } from 'react-dom';
import { ExternalLink, FileText, Loader2, X } from 'lucide-react';
import { resolveMediaUrl } from '../../lib/mediaUrl';
import { useApproveLedgerPaymentProof, useRejectLedgerPaymentProof } from '../../hooks/mutations/useLedgerMutations';
import ErrorTraits from '../../lib/traits/error.traits';
import { toast } from 'sonner';

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-PK', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * @param {{
 *   open: boolean,
 *   onClose: () => void,
 *   proof: object|null,
 *   landlordName?: string,
 *   agreedAmount?: number,
 * }} props
 */
export default function PaymentProofReviewModal({
  open,
  onClose,
  proof,
  landlordName,
  agreedAmount,
}) {
  const [rejectNotes, setRejectNotes] = useState('');
  const approveMutation = useApproveLedgerPaymentProof();
  const rejectMutation = useRejectLedgerPaymentProof();

  if (!open || !proof) return null;

  const proofUrl = resolveMediaUrl(proof.proofUrl);
  const isImage = /\.(jpe?g|png|webp)(\?|$)/i.test(proofUrl ?? '') || proof.fileName?.match(/\.(jpe?g|png|webp)$/i);

  const handleApprove = async () => {
    try {
      await approveMutation.mutateAsync(proof.id);
      toast.success('Payment proof approved and payment recorded');
      onClose();
    } catch (error) {
      toast.error(ErrorTraits.normalize(error).message);
    }
  };

  const handleReject = async () => {
    try {
      await rejectMutation.mutateAsync({
        proofId: proof.id,
        reviewNotes: rejectNotes || null,
      });
      toast.success('Payment proof rejected — landlord can upload again');
      setRejectNotes('');
      onClose();
    } catch (error) {
      toast.error(ErrorTraits.normalize(error).message);
    }
  };

  const busy = approveMutation.isPending || rejectMutation.isPending;

  return createPortal(
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <div
        className="bg-[var(--card)] border border-[var(--border)] rounded-xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)] sticky top-0 bg-[var(--card)] z-10">
          <div>
            <h3 className="text-sm font-bold text-[var(--foreground)]">Review payment proof</h3>
            <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
              {landlordName ?? proof.landlord?.fullName ?? proof.landlord?.email ?? 'Landlord'}
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-1 rounded-md hover:bg-[var(--muted)]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <dl className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <dt className="text-[var(--muted-foreground)] font-semibold uppercase tracking-wider">Amount</dt>
              <dd className="mt-1 font-bold text-sm">
                PKR {Number(agreedAmount ?? proof.agreedAmount ?? 0).toLocaleString()}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--muted-foreground)] font-semibold uppercase tracking-wider">Period due</dt>
              <dd className="mt-1 font-medium">{formatDate(proof.periodDueDate)}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-[var(--muted-foreground)] font-semibold uppercase tracking-wider">Submitted</dt>
              <dd className="mt-1 font-medium">{formatDate(proof.submittedAt)}</dd>
            </div>
          </dl>

          <div className="rounded-xl border border-[var(--border)] overflow-hidden">
            {isImage && proofUrl ? (
              <img src={proofUrl} alt="Payment proof" className="w-full max-h-72 object-contain bg-[var(--muted)]" />
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 py-10 bg-[var(--muted)]/40">
                <FileText className="w-10 h-10 text-[var(--muted-foreground)]" />
                <p className="text-xs text-[var(--muted-foreground)]">{proof.fileName ?? 'Document'}</p>
              </div>
            )}
            {proofUrl && (
              <a
                href={proofUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold text-theme-500 border-t border-[var(--border)] hover:bg-[var(--muted)]"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open full file
              </a>
            )}
          </div>

          <label className="block text-xs font-semibold">
            Rejection notes (optional)
            <textarea
              value={rejectNotes}
              onChange={(e) => setRejectNotes(e.target.value)}
              rows={2}
              placeholder="Reason if rejecting the proof…"
              className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm"
            />
          </label>

          <div className="flex flex-col sm:flex-row gap-2 pt-1">
            <button
              type="button"
              onClick={handleReject}
              disabled={busy}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-red-500/40 text-red-600 text-xs font-bold hover:bg-red-500/10 disabled:opacity-50"
            >
              {rejectMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Reject
            </button>
            <button
              type="button"
              onClick={handleApprove}
              disabled={busy}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 disabled:opacity-50"
            >
              {approveMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Approve & record payment
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
