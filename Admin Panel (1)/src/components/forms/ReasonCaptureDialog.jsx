import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, X } from 'lucide-react';
import { FormField, textareaClassName } from './FormField';
import { useThrottledSubmit } from '../../hooks/useThrottledSubmit';
import { cn } from '../../lib/utils';

/**
 * @param {{
 *   open: boolean,
 *   onClose: () => void,
 *   title: string,
 *   description?: string,
 *   submitLabel?: string,
 *   required?: boolean,
 *   pending?: boolean,
 *   initialReason?: string,
 *   onSubmit: (reason: string) => void | Promise<void>,
 * }} props
 */
export default function ReasonCaptureDialog({
  open,
  onClose,
  title,
  description,
  submitLabel = 'Confirm',
  required = true,
  pending = false,
  initialReason = '',
  onSubmit,
}) {
  const schema = required
    ? z.object({ reason: z.string().trim().min(3, 'Enter at least 3 characters').max(2000) })
    : z.object({ reason: z.string().trim().max(2000).optional() });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { reason: initialReason },
    mode: 'onChange',
  });

  useEffect(() => {
    if (open) reset({ reason: initialReason });
  }, [open, initialReason, reset]);

  const submit = useThrottledSubmit(
    handleSubmit(async ({ reason }) => {
      await onSubmit(reason?.trim() ?? '');
    }),
    500,
  );

  if (!open || typeof document === 'undefined') return null;

  const busy = pending || isSubmitting;

  return createPortal(
    <div className="fixed inset-0 z-[10001] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-md bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-2xl overflow-hidden animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-[3px] bg-theme-500" />
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-[var(--border)]">
          <div>
            <h3 className="text-base font-bold text-[var(--foreground)]">{title}</h3>
            {description && (
              <p className="text-sm text-[var(--muted-foreground)] mt-0.5">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-4" noValidate>
          <FormField
            label={required ? 'Reason' : 'Reason (optional)'}
            required={required}
            error={errors.reason?.message}
          >
            <textarea
              rows={4}
              className={textareaClassName(Boolean(errors.reason))}
              placeholder="Explain your decision…"
              {...register('reason')}
            />
          </FormField>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="px-4 py-2 text-sm font-bold border border-[var(--border)] rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className={cn(
                'flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-lg text-white bg-theme-500 disabled:opacity-60',
              )}
            >
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}
              {submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
