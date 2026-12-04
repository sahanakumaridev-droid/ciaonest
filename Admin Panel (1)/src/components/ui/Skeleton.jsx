import { cn } from '../../lib/utils';

/**
 * @param {import('react').HTMLAttributes<HTMLDivElement>} props
 */
export default function Skeleton({ className, ...props }) {
  return (
    <div
      className={cn('skeleton-shimmer rounded-md bg-[var(--muted)]', className)}
      aria-hidden
      {...props}
    />
  );
}
