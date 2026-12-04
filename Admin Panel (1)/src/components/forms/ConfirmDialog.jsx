import { createPortal } from 'react-dom';
import { Loader2, X, AlertTriangle } from 'lucide-react';
import { cn } from '../../lib/utils';

/**
 * Accessible confirmation dialog for destructive or irreversible actions.
 *
 * @param {{
 *   open: boolean,
 *   onClose: () => void,
 *   onConfirm: () => void | Promise<void>,
 *   title: string,
 *   description?: string,
 *   confirmLabel?: string,
 *   cancelLabel?: string,
 *   variant?: 'danger' | 'default',
 *   pending?: boolean,
 * }} props
 */
export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'default',
  pending = false,
}) {
  if (!open || typeof document === 'undefined') return null;

  const isDanger = variant === 'danger';

  return createPortal(
    <div className="fixed inset-0 z-[10001] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={pending ? undefined : onClose} aria-hidden />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby={description ? 'confirm-dialog-desc' : undefined}
        className="relative w-full max-w-md bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-2xl overflow-hidden animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={cn('h-[3px]', isDanger ? 'bg-destructive' : 'bg-theme-500')} />
        <div className="flex items-start gap-3 px-5 py-4 border-b border-[var(--border)]">
          <div
            className={cn(
              'w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0',
              isDanger ? 'bg-destructive/10 text-destructive' : 'bg-theme-500/10 text-theme-500',
            )}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 id="confirm-dialog-title" className="text-base font-bold text-[var(--foreground)]">
              {title}
            </h3>
            {description && (
              <p id="confirm-dialog-desc" className="text-sm text-[var(--muted-foreground)] mt-1">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex justify-end gap-2 p-5">
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            className="px-4 py-2 text-sm font-bold border border-[var(--border)] rounded-lg"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => onConfirm()}
            className={cn(
              'flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-lg text-white disabled:opacity-60',
              isDanger ? 'bg-destructive hover:bg-destructive/90' : 'bg-theme-500 hover:bg-theme-600',
            )}
          >
            {pending && <Loader2 className="w-4 h-4 animate-spin" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
