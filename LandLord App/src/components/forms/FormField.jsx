import { cn } from '../../lib/utils';

/**
 * Label + control + inline validation error.
 *
 * @param {{
 *   label: string,
 *   error?: string,
 *   hint?: string,
 *   required?: boolean,
 *   children: import('react').ReactNode,
 *   className?: string,
 * }} props
 */
export function FormField({ label, error, hint, required, children, className }) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <label className="block text-xs font-bold uppercase tracking-wider text-[var(--muted-foreground)]">
        {label}
        {required && <span className="text-destructive ml-0.5">*</span>}
      </label>
      {children}
      {error && (
        <p className="flex items-center gap-1.5 text-xs text-destructive animate-fade-in" role="alert">
          <span className="flex-shrink-0 w-3.5 h-3.5 rounded-full bg-destructive/15 inline-flex items-center justify-center text-[9px] font-black">
            !
          </span>
          {error}
        </p>
      )}
      {!error && hint && (
        <p className="text-[10px] text-[var(--muted-foreground)]">{hint}</p>
      )}
    </div>
  );
}

export const formInputCls = cn(
  'w-full h-10 px-3 text-sm bg-[var(--input-background)] border rounded-lg text-[var(--foreground)]',
  'focus:outline-none focus:ring-2 focus:ring-theme-500/30 focus:border-theme-500',
  'disabled:opacity-60',
);

export const formTextareaCls = cn(
  'w-full min-h-[100px] px-3 py-2.5 text-sm leading-relaxed bg-[var(--input-background)] border rounded-lg text-[var(--foreground)]',
  'focus:outline-none focus:ring-2 focus:ring-theme-500/30 focus:border-theme-500',
  'disabled:opacity-60 resize-y',
);

/**
 * @param {boolean} [hasError]
 */
export function inputClassName(hasError) {
  return cn(formInputCls, hasError ? 'border-destructive' : 'border-[var(--border)]');
}

/**
 * @param {boolean} [hasError]
 */
export function textareaClassName(hasError) {
  return cn(formTextareaCls, hasError ? 'border-destructive' : 'border-[var(--border)]');
}

export default FormField;
