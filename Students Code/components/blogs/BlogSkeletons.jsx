"use client";

import Skeleton from "@/components/ui/Skeleton";

export function BlogCardSkeleton({ featured = false }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#15314A]/10 bg-white shadow-sm">
      <Skeleton className={`w-full rounded-none ${featured ? "aspect-[16/10]" : "aspect-[16/9]"}`} />
      <div className="space-y-3 p-5 sm:p-6">
        <div className="flex gap-2">
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-5 w-24 rounded-full" />
        </div>
        <Skeleton className="h-5 w-[90%]" />
        <Skeleton className="h-5 w-[70%]" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-[85%]" />
        <Skeleton className="h-4 w-24 mt-1" />
      </div>
    </div>
  );
}

export function BlogListSkeleton({ count = 6 }) {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading articles">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Skeleton className="h-11 w-full sm:max-w-md rounded-xl" />
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-8 w-12 rounded-full" />
          <Skeleton className="h-8 w-24 rounded-full" />
          <Skeleton className="h-8 w-20 rounded-full" />
          <Skeleton className="h-8 w-16 rounded-full hidden sm:block" />
        </div>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: count }).map((_, i) => (
          <BlogCardSkeleton key={i} featured={i < 3} />
        ))}
      </div>
    </div>
  );
}

export function BlogDetailHeroSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading article">
      <div className="flex flex-wrap gap-3">
        <Skeleton className="h-6 w-24 rounded-full bg-white/10" />
        <Skeleton className="h-6 w-36 rounded-full bg-white/10" />
      </div>
      <Skeleton className="h-10 sm:h-12 w-[95%] bg-white/10" />
      <Skeleton className="h-10 sm:h-12 w-[70%] bg-white/10" />
      <Skeleton className="h-5 w-full max-w-xl bg-white/10 mt-2" />
      <Skeleton className="h-5 w-[80%] max-w-lg bg-white/10" />
    </div>
  );
}

export function BlogDetailBodySkeleton() {
  return (
    <article className="bg-[#FAFAFA] py-10 sm:py-14" aria-busy="true">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-8">
        <Skeleton className="aspect-[21/9] w-full rounded-2xl sm:aspect-[2/1]" />
        <div className="space-y-4 rounded-2xl border border-[#15314A]/10 bg-white p-5 sm:p-8 shadow-sm">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-[95%]" />
          <Skeleton className="h-4 w-[88%]" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-[92%]" />
          <Skeleton className="h-4 w-[75%]" />
          <Skeleton className="h-4 w-full mt-4" />
          <Skeleton className="h-4 w-[90%]" />
          <Skeleton className="h-4 w-[85%]" />
          <Skeleton className="h-4 w-[60%]" />
          <div className="flex gap-2 border-t border-[#15314A]/10 pt-6 mt-6">
            <Skeleton className="h-7 w-16 rounded-full" />
            <Skeleton className="h-7 w-20 rounded-full" />
            <Skeleton className="h-7 w-14 rounded-full" />
          </div>
        </div>
      </div>
    </article>
  );
}

export function BlogRelatedSkeleton({ count = 3 }) {
  return (
    <section className="bg-white py-12 sm:py-16" aria-busy="true" aria-label="Loading related articles">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Skeleton className="h-8 w-48 mb-6" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: count }).map((_, i) => (
            <BlogCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
