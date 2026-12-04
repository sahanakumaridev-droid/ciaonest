import Skeleton from './Skeleton';

/**
 * Shared loading state for standalone create/edit form pages.
 *
 * @param {{ fieldCount?: number, showBackLink?: boolean }} props
 */
export default function FormPageSkeleton({ fieldCount = 6, showBackLink = true }) {
  return (
    <div className="animate-fade-in space-y-5 max-w-3xl" aria-busy="true" aria-label="Loading form">
      {showBackLink && <Skeleton className="h-4 w-28" />}
      <div className="space-y-2">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-72" />
      </div>
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
        <Skeleton className="h-[3px] w-full rounded-none" />
        <div className="p-5 sm:p-6 space-y-4">
          {Array.from({ length: fieldCount }).map((_, i) => (
            <div key={i} className="space-y-1.5">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </div>
        <div className="px-5 py-4 border-t border-[var(--border)] flex justify-end gap-2">
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-32" />
        </div>
      </div>
    </div>
  );
}
