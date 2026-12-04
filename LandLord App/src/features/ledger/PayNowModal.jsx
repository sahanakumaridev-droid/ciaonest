import { createPortal } from 'react-dom';
import { X, Building2, AlertCircle, Loader2 } from 'lucide-react';
import { useLedgerBankDetails } from '../../hooks/queries/useLedger';

/**
 * @param {{ open: boolean, onClose: () => void, amount?: number }} props
 */
export default function PayNowModal({ open, onClose, amount }) {
  const { data: bank, isLoading, isError } = useLedgerBankDetails({ enabled: open });

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/50"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="bg-[var(--card)] border border-[var(--border)] rounded-xl w-full max-w-md shadow-2xl animate-fade-in"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pay-now-modal-title"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
          <div>
            <h3 id="pay-now-modal-title" className="text-sm font-bold text-[var(--foreground)]">
              Bank transfer details
            </h3>
            <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
              Transfer PKR {Number(amount ?? 0).toLocaleString()} to the account below
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-[var(--muted)] flex items-center justify-center"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-8 text-[var(--muted-foreground)]">
              <Loader2 className="w-5 h-5 animate-spin" />
            </div>
          ) : isError || !bank?.isConfigured ? (
            <div className="flex items-start gap-3 rounded-lg border border-amber-500/30 bg-amber-500/8 px-4 py-3 text-sm text-amber-800">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <p>Bank details are not configured yet. Please contact CiaoNest support.</p>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2 text-theme-500">
                <Building2 className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-wider">Payment instructions</span>
              </div>
              <dl className="space-y-3">
                {bank.fields.map((field) => (
                  <div key={field.label} className="rounded-lg border border-[var(--border)] px-3 py-2.5">
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">
                      {field.label}
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-[var(--foreground)] break-all select-all">
                      {field.value}
                    </dd>
                  </div>
                ))}
              </dl>
              {bank.instructions && (
                <p className="text-xs text-[var(--muted-foreground)] leading-relaxed border-t border-[var(--border)] pt-3">
                  {bank.instructions}
                </p>
              )}
            </>
          )}

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-theme-500 text-white hover:bg-theme-600"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
