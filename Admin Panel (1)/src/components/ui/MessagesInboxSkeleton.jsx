import Skeleton from './Skeleton';

export default function MessagesInboxSkeleton({ variant = 'list', className = '' }) {
  if (variant === 'thread') {
    return (
      <div className={`flex flex-col flex-1 min-h-0 ${className}`}>
        <div className="flex-1 min-h-0 p-4 space-y-3 dashboard-messages-thread-bg animate-pulse">
          <Skeleton className="h-12 w-[min(100%,14rem)] rounded-2xl" />
          <Skeleton className="h-16 w-[min(100%,18rem)] rounded-2xl ml-auto" />
          <Skeleton className="h-10 w-[min(100%,12rem)] rounded-2xl" />
        </div>
        <div className="dashboard-messages-readonly-footer border-t border-[var(--border)] bg-[var(--muted)]/20">
          <Skeleton className="h-4 w-48 mx-auto" />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`messages-panel bg-[var(--card)] border border-[var(--border)] rounded-xl p-0 overflow-hidden flex flex-col lg:flex-row lg:flex-1 lg:min-h-0 animate-pulse ${className}`}
      aria-busy="true"
    >
      <aside className="w-full lg:w-[320px] flex flex-col min-h-0 border-b lg:border-b-0 lg:border-r border-[var(--border)]">
        <div className="p-3 border-b border-[var(--border)]">
          <Skeleton className="h-11 w-full rounded-lg" />
        </div>
        <div className="divide-y divide-[var(--border)]">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="px-4 py-3.5 flex gap-3 min-h-[72px] items-center">
              <Skeleton className="w-12 h-12 rounded-full shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-3/4" />
                <Skeleton className="h-2 w-full" />
              </div>
            </div>
          ))}
        </div>
      </aside>
      <div className="hidden lg:flex flex-1 p-6 space-y-3">
        <Skeleton className="h-14 rounded-xl w-full" />
        <Skeleton className="h-16 rounded-2xl w-3/4 ml-auto" />
      </div>
    </div>
  );
}
