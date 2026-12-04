"use client";

import Skeleton from "@/components/ui/Skeleton";
import SiteLayout from "@/components/layout/SiteLayout";

export function PropertyCardSkeleton() {
  return (
    <div className="property-list-card flex flex-col lg:flex-row items-stretch overflow-hidden rounded-2xl bg-white border border-[#15314A]/8 p-0">
      <Skeleton className="property-list-card__media w-full shrink-0 aspect-[16/10] lg:aspect-auto lg:w-[240px] lg:min-h-[180px] rounded-none rounded-t-2xl lg:rounded-l-2xl lg:rounded-tr-none" />
      <div className="flex-1 p-3 space-y-2">
        <Skeleton className="h-4 w-[85%]" />
        <Skeleton className="h-3 w-[60%]" />
        <Skeleton className="h-3 w-[45%]" />
        <div className="flex justify-end gap-2 pt-1">
          <Skeleton className="h-6 w-14 rounded-lg" />
          <Skeleton className="h-6 w-16 rounded-lg" />
        </div>
        <div className="flex justify-between items-center pt-1">
          <div className="flex gap-1.5">
            <Skeleton className="h-5 w-12 rounded-md" />
            <Skeleton className="h-5 w-12 rounded-md" />
          </div>
          <Skeleton className="h-4 w-12" />
        </div>
      </div>
    </div>
  );
}

export function PropertyListSkeleton({ count = 5 }) {
  return (
    <div className="properties-list-panel__cards space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <PropertyCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function MapPanelSkeleton() {
  return (
    <div className="h-full w-full min-h-[300px] bg-[#E8EDF2] p-4 relative overflow-hidden">
      <div className="absolute inset-0 opacity-40">
        <Skeleton className="absolute top-[18%] left-[22%] h-8 w-16 rounded-full" />
        <Skeleton className="absolute top-[32%] left-[48%] h-8 w-14 rounded-full" />
        <Skeleton className="absolute top-[45%] left-[35%] h-8 w-[4.5rem] rounded-full" />
        <Skeleton className="absolute top-[28%] right-[20%] h-8 w-16 rounded-full" />
        <Skeleton className="absolute bottom-[30%] left-[28%] h-8 w-14 rounded-full" />
        <Skeleton className="absolute bottom-[22%] right-[32%] h-8 w-16 rounded-full" />
      </div>
      <div className="absolute bottom-5 left-5 right-5 sm:left-auto sm:right-5 sm:w-[300px]">
        <Skeleton className="h-36 w-full rounded-2xl" />
      </div>
      <div className="absolute top-4 right-4 flex flex-col gap-2">
        <Skeleton className="h-9 w-9 rounded-lg" />
        <Skeleton className="h-9 w-9 rounded-lg" />
      </div>
    </div>
  );
}

function SearchToolbarSkeleton() {
  return (
    <div className="properties-search-card">
      <div className="flex flex-wrap gap-2">
        <Skeleton className="h-11 flex-1 min-w-[200px] rounded-xl" />
        <Skeleton className="h-11 w-28 rounded-xl hidden sm:block" />
        <Skeleton className="h-11 w-24 rounded-xl hidden md:block" />
        <Skeleton className="h-11 w-28 rounded-xl hidden lg:block" />
        <Skeleton className="h-11 w-24 rounded-xl ml-auto" />
      </div>
    </div>
  );
}

function ExplorerSkeleton() {
  return (
    <div className="properties-split">
      <aside className="properties-list-panel flex">
        <div className="properties-list-panel__head w-full">
          <div className="space-y-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-40" />
          </div>
          <Skeleton className="h-9 w-28 rounded-xl" />
        </div>
        <div className="properties-list-panel__scroll">
          <PropertyListSkeleton count={4} />
        </div>
      </aside>
      <div className="properties-map-panel hidden lg:block">
        <div className="properties-map-panel__inner">
          <MapPanelSkeleton />
        </div>
      </div>
    </div>
  );
}

/** Full page — Suspense while search params hydrate */
export function PropertiesPageSkeleton() {
  return (
    <SiteLayout>
      <section className="relative overflow-hidden bg-[#0A1628] pt-24 sm:pt-28 pb-20 sm:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center animate-pulse">
          <div className="h-6 w-36 mx-auto rounded-full mb-5 bg-white/10" />
          <div className="h-10 sm:h-12 max-w-md mx-auto rounded-lg bg-white/10" />
          <div className="h-5 max-w-sm mx-auto mt-4 rounded-md bg-white/10" />
        </div>
      </section>

      <div className="properties-search-overlap">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SearchToolbarSkeleton />
        </div>
      </div>

      <section className="properties-explorer-shell">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Skeleton className="h-10 w-full rounded-xl mb-3" />
          <ExplorerSkeleton />
        </div>
      </section>

      <section className="py-16 bg-[#15314A]/5">
        <div className="max-w-3xl mx-auto px-4 text-center space-y-4">
          <Skeleton className="h-8 w-64 mx-auto" />
          <Skeleton className="h-4 w-80 mx-auto" />
          <div className="flex justify-center gap-3 pt-2">
            <Skeleton className="h-11 w-40 rounded-xl" />
            <Skeleton className="h-11 w-36 rounded-xl" />
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}

/** Map column only while Leaflet loads */
export function PropertiesMapLoadingSkeleton() {
  return <MapPanelSkeleton />;
}

export function PropertyDetailSkeleton() {
  return (
    <div className="property-detail-layout">
      <div className="property-detail-gallery-wrap">
        <Skeleton className="w-full aspect-[16/10] sm:aspect-[16/9] rounded-2xl" />
      </div>
      <aside className="property-detail-sidebar">
        <Skeleton className="h-72 w-full rounded-2xl" />
      </aside>
      <div className="property-detail-main">
        <Skeleton className="h-40 w-full rounded-2xl" />
        <Skeleton className="h-32 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    </div>
  );
}
