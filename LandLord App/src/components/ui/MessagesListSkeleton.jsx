export default function MessagesListSkeleton({ className = '', variant = 'list' }) {
  if (variant === 'thread') {
    return (
      <div className={`flex flex-col flex-1 min-h-0 ${className}`}>
        <div className="flex-1 min-h-0 p-4 space-y-3 dashboard-messages-thread-bg animate-pulse">
          <div className="h-12 w-[min(100%,14rem)] rounded-2xl bg-[var(--muted)]" />
          <div className="h-16 w-[min(100%,18rem)] rounded-2xl bg-[var(--muted)] ml-auto" />
          <div className="h-10 w-[min(100%,12rem)] rounded-2xl bg-[var(--muted)]" />
        </div>
        <div className="dashboard-messages-composer shrink-0 border-t border-[var(--border)] bg-[var(--card)]">
          <div className="flex items-center gap-1.5">
            <div className="flex-1 h-11 rounded-full bg-[var(--muted)]" />
            <div className="w-11 h-11 rounded-full bg-[var(--muted)] shrink-0" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`messages-panel bg-[var(--card)] border border-[var(--border)] rounded-xl p-0 overflow-hidden flex flex-col lg:flex-row lg:flex-1 lg:min-h-0 animate-pulse ${className}`}
    >
      <aside className="w-full lg:w-[300px] flex flex-col min-h-0 border-b lg:border-b-0 lg:border-r border-[var(--border)] p-4 space-y-3">
        <div className="h-11 rounded-lg bg-[var(--muted)] w-full" />
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex gap-3 min-h-[72px] items-center">
            <div className="w-12 h-12 rounded-full bg-[var(--muted)] shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-3 bg-[var(--muted)] rounded w-2/3" />
              <div className="h-2 bg-[var(--muted)] rounded w-full" />
            </div>
          </div>
        ))}
      </aside>
      <div className="hidden lg:flex flex-1 p-6 space-y-3">
        <div className="h-14 bg-[var(--muted)] rounded-xl w-full" />
        <div className="h-16 bg-[var(--muted)] rounded-2xl w-3/4 ml-auto" />
      </div>
    </div>
  );
}
