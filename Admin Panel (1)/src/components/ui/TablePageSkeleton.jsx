import Skeleton from './Skeleton';
import { cn } from '../../lib/utils';

/**
 * Shared loading state for admin list/table pages (matches PageShell + DataTable layout).
 *
 * @param {{
 *   columnCount?: number,
 *   rowCount?: number,
 *   showAddButton?: boolean,
 *   className?: string,
 * }} props
 */
export default function TablePageSkeleton({
  columnCount = 5,
  rowCount = 8,
  showAddButton = true,
  className,
}) {
  return (
    <div className={cn('animate-fade-in space-y-5', className)} aria-busy="true" aria-label="Loading">
      <div className="space-y-2">
        <Skeleton className="h-8 w-52 max-w-full" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Skeleton className="h-10 flex-1 max-w-lg" />
        <div className="flex gap-2">
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-24" />
          {showAddButton && <Skeleton className="h-10 w-28" />}
        </div>
      </div>

      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
        <Skeleton className="h-[3px] w-full rounded-none" />
        <div className="px-4 py-3 border-b border-[var(--border)] flex gap-3">
          {Array.from({ length: columnCount }).map((_, i) => (
            <Skeleton key={`h-${i}`} className={cn('h-4', i === 0 ? 'w-16' : 'flex-1')} />
          ))}
        </div>
        <div className="divide-y divide-[var(--border)]">
          {Array.from({ length: rowCount }).map((_, r) => (
            <div key={r} className="flex items-center gap-3 px-4 py-3">
              <Skeleton className="w-10 h-10 rounded-lg flex-shrink-0" />
              {Array.from({ length: columnCount - 1 }).map((_, c) => (
                <Skeleton key={c} className="h-8 flex-1" />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
