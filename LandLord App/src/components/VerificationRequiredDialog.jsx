import { ShieldAlert, X } from 'lucide-react';

export function VerificationRequiredDialog({ open, onClose }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/40"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="relative w-full max-w-md bg-[var(--card)] border border-[var(--border)] rounded-2xl shadow-2xl overflow-hidden animate-fade-in"
        onClick={(e) => e.stopPropagation()}
        role="alertdialog"
        aria-labelledby="verification-dialog-title"
        aria-describedby="verification-dialog-desc"
      >
        <div className="h-1 bg-gradient-to-r from-amber-500 to-amber-600" />
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-[var(--muted-foreground)] hover:bg-[var(--muted)] transition-colors"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="px-6 py-6">
          <div className="w-12 h-12 rounded-xl bg-amber-500/15 flex items-center justify-center mb-4">
            <ShieldAlert className="w-6 h-6 text-amber-600" />
          </div>
          <h2 id="verification-dialog-title" className="text-lg font-bold text-[var(--foreground)]">
            Not verified yet
          </h2>
          <p id="verification-dialog-desc" className="text-sm text-[var(--muted-foreground)] mt-2 leading-relaxed">
            Please wait until admin approves your request. You can browse your dashboard and complete your profile while your verification is in progress.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="mt-5 w-full py-2.5 bg-theme-500 hover:bg-theme-600 text-white text-sm font-semibold rounded-xl transition-colors"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
}
