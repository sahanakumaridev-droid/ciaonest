import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';

/**
 * @param {{
 *   page: number,
 *   totalPages: number,
 *   total?: number,
 *   onPageChange: (page: number) => void,
 *   suffix?: string,
 *   className?: string,
 * }} props
 */
export default function ListPager({
  page,
  totalPages,
  total,
  onPageChange,
  suffix = 'threads',
  className = '',
}) {
  if (totalPages <= 1) return null;

  return (
    <div
      className={cn(
        'flex items-center justify-between gap-2 px-3 py-2 border-t border-[var(--border)] bg-[var(--muted)]/20 text-[10px] shrink-0',
        className,
      )}
    >
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="p-1.5 rounded-md border border-[var(--border)] disabled:opacity-40 hover:bg-[var(--muted)]"
        aria-label="Previous page"
      >
        <ChevronLeft className="w-3.5 h-3.5" />
      </button>
      <span className="text-[var(--muted-foreground)] font-semibold tabular-nums">
        {page} / {totalPages}
        {total != null ? ` · ${total} ${suffix}` : ''}
      </span>
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className="p-1.5 rounded-md border border-[var(--border)] disabled:opacity-40 hover:bg-[var(--muted)]"
        aria-label="Next page"
      >
        <ChevronRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
