"use client";

import Skeleton from "@/components/ui/Skeleton";

export function FeaturedPropertyCardSkeleton() {
  return (
    <div className="shrink-0 w-[340px] sm:w-[400px] rounded-2xl bg-white border border-gray-100 shadow-sm overflow-hidden">
      <Skeleton className="h-64 w-full rounded-none" />
      <div className="p-6 space-y-3">
        <Skeleton className="h-5 w-[80%]" />
        <Skeleton className="h-4 w-[55%]" />
        <div className="flex gap-2">
          <Skeleton className="h-6 w-14 rounded-md" />
          <Skeleton className="h-6 w-14 rounded-md" />
          <Skeleton className="h-6 w-14 rounded-md" />
        </div>
        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <Skeleton className="h-8 w-28" />
          <Skeleton className="h-10 w-28 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function FeaturedListingsSkeleton({ count = 3 }) {
  return (
    <div className="flex gap-6 overflow-hidden px-4 sm:px-6 lg:px-8">
      {Array.from({ length: count }).map((_, i) => (
        <FeaturedPropertyCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function LatestPropertyCardSkeleton() {
  return (
    <div className="rounded-2xl bg-white border border-gray-100 shadow-sm overflow-hidden">
      <Skeleton className="h-44 w-full rounded-none" />
      <div className="p-4 space-y-2.5">
        <Skeleton className="h-4 w-[75%]" />
        <Skeleton className="h-3 w-[50%]" />
        <div className="flex gap-1.5">
          <Skeleton className="h-5 w-10 rounded" />
          <Skeleton className="h-5 w-10 rounded" />
          <Skeleton className="h-5 w-10 rounded" />
        </div>
        <Skeleton className="h-5 w-24 mt-1" />
      </div>
    </div>
  );
}

export function LatestListingsSkeleton({ count = 6 }) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <LatestPropertyCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function AIPropertyCardSkeleton() {
  return (
    <div className="shrink-0 w-[310px] sm:w-[330px] rounded-2xl overflow-hidden bg-[#0F1923] border border-white/5">
      <Skeleton className="h-[210px] w-full rounded-none bg-white/10" />
      <div className="px-5 py-5 space-y-3">
        <Skeleton className="h-4 w-[70%] bg-white/10" />
        <Skeleton className="h-3 w-[55%] bg-white/10" />
        <div className="flex gap-2">
          <Skeleton className="h-5 w-12 rounded-md bg-white/10" />
          <Skeleton className="h-5 w-12 rounded-md bg-white/10" />
          <Skeleton className="h-5 w-12 rounded-md bg-white/10" />
        </div>
        <Skeleton className="h-px w-full bg-white/10" />
        <div className="flex justify-between items-center">
          <Skeleton className="h-7 w-24 bg-white/10" />
          <Skeleton className="h-8 w-16 rounded-lg bg-white/10" />
        </div>
      </div>
    </div>
  );
}

export function AIRecommendationsSkeleton({ count = 4 }) {
  return (
    <div className="flex gap-6 overflow-hidden px-4 sm:px-6 lg:px-8">
      {Array.from({ length: count }).map((_, i) => (
        <AIPropertyCardSkeleton key={i} />
      ))}
    </div>
  );
}
