"use client";

import Skeleton from "@/components/ui/Skeleton";

export function UniversityCardSkeleton() {
  return (
    <div className="shrink-0 w-[260px] sm:w-[280px] rounded-2xl overflow-hidden border border-gray-100 shadow-sm aspect-[4/5]">
      <Skeleton className="w-full h-full rounded-none" />
    </div>
  );
}

export function UniversitySliderSkeleton() {
  return (
    <div className="flex gap-5 overflow-hidden px-4 sm:px-6 lg:px-8">
      {Array.from({ length: 4 }).map((_, i) => (
        <UniversityCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function AreaCardSkeleton() {
  return (
    <div className="rounded-xl aspect-[4/5] overflow-hidden border border-white/10">
      <Skeleton className="w-full h-full rounded-none" />
    </div>
  );
}

export function AreaSliderSkeleton() {
  return (
    <div className="flex gap-3.5 overflow-hidden">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="shrink-0 w-[170px]">
          <AreaCardSkeleton />
        </div>
      ))}
    </div>
  );
}

export function AreaGridSkeleton({ count = 10 }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <AreaCardSkeleton key={i} />
      ))}
    </div>
  );
}
