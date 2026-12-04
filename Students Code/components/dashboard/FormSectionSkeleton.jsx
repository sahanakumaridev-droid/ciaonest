import Skeleton from "@/components/ui/Skeleton";

/**
 * @param {{ rows?: number }} props
 */
export default function FormSectionSkeleton({ rows = 6 }) {
  return (
    <div className="dashboard-card space-y-5">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-11 w-full rounded-xl" />
        </div>
      ))}
      <Skeleton className="h-11 w-36 rounded-xl" />
    </div>
  );
}
