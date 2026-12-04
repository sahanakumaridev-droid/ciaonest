"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Heart, GitCompare, Loader2 } from "lucide-react";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import SavedPropertyCard from "@/components/dashboard/SavedPropertyCard";
import SavedComparePanel from "@/components/dashboard/SavedComparePanel";
import { useStudentData } from "@/context/StudentDataContext";

const SORTS = [
  { id: "recent", label: "Recently saved" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "rating", label: "Top rated" },
];

export default function SavedContent() {
  const { savedProperties, savedLoading, data } = useStudentData();
  const [sort, setSort] = useState("recent");
  const compareCount = data?.comparePropertyIds?.length ?? 0;

  const properties = useMemo(() => {
    const sorted = [...savedProperties];
    if (sort === "price-asc") sorted.sort((a, b) => a.rent - b.rent);
    if (sort === "price-desc") sorted.sort((a, b) => b.rent - a.rent);
    if (sort === "rating") sorted.sort((a, b) => b.rating - a.rating);
    return sorted;
  }, [savedProperties, sort]);

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Saved properties"
        subtitle={`${properties.length} homes in your shortlist`}
      />

      <SavedComparePanel />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-[#6B7280]">
          <GitCompare className="w-4 h-4" />
          {compareCount}/3 selected to compare
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="text-sm border border-[#15314A]/12 rounded-xl px-3 py-2 bg-white text-[#15314A] outline-none focus:border-[#A51C30]/40 min-h-[44px]"
        >
          {SORTS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {savedLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-[#A51C30]" />
        </div>
      ) : properties.length ? (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {properties.map((p) => (
            <SavedPropertyCard key={p.id} property={p} showCompare />
          ))}
        </div>
      ) : (
        <div className="dashboard-card text-center py-14">
          <Heart className="w-12 h-12 text-[#A51C30]/30 mx-auto mb-4" />
          <h2 className="text-lg font-bold text-[#15314A]">No saved properties</h2>
          <p className="mt-2 text-sm text-[#6B7280] max-w-sm mx-auto">
            Tap the heart on any listing while browsing to save it here for easy comparison.
          </p>
          <Link href="/properties" className="btn-primary inline-flex mt-6 px-6 py-3 text-sm">
            <span className="relative z-10">Browse properties</span>
          </Link>
        </div>
      )}
    </div>
  );
}
