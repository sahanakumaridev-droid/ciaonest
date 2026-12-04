import { Loader2, Sparkles } from 'lucide-react';
import { cn } from '../../../lib/utils';

const inputCls =
  'w-full h-10 px-3 text-sm bg-[var(--input-background)] border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-theme-500/30';

/**
 * @param {{
 *   value: string,
 *   onChange: (hex: string) => void,
 *   onDetect?: () => void,
 *   detectPending?: boolean,
 *   auto?: boolean,
 *   onAutoChange?: (v: boolean) => void,
 * }} props
 */
export default function AccentColorField({
  value,
  onChange,
  onDetect,
  detectPending = false,
  auto = false,
  onAutoChange,
}) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-bold text-[var(--foreground)]">Card accent color</p>
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="color"
          value={value || '#1B3A5C'}
          onChange={(e) => {
            onChange(e.target.value);
            onAutoChange?.(false);
          }}
          className="w-12 h-10 rounded-lg border border-[var(--border)] cursor-pointer p-0.5"
        />
        <input
          className={cn(inputCls, 'font-mono max-w-[8rem]')}
          value={value || ''}
          onChange={(e) => {
            onChange(e.target.value);
            onAutoChange?.(false);
          }}
          placeholder="#1B3A5C"
        />
        {onDetect && (
          <button
            type="button"
            disabled={detectPending}
            onClick={onDetect}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold border border-[var(--border)] rounded-lg hover:bg-[var(--muted)] disabled:opacity-50"
          >
            {detectPending ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            Detect from logo
          </button>
        )}
      </div>
      {onAutoChange && (
        <label className="flex items-center gap-2 text-xs text-[var(--muted-foreground)] cursor-pointer">
          <input
            type="checkbox"
            checked={auto}
            onChange={(e) => onAutoChange(e.target.checked)}
            className="rounded border-[var(--border)]"
          />
          Use auto-detected color when logo is uploaded
        </label>
      )}
    </div>
  );
}
