"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ExternalLink,
  Heart,
  Loader2,
  Pin,
  Search,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import ListPager from "@/components/ui/ListPager";
import {
  OPPORTUNITY_CATEGORY_LABELS,
  OPPORTUNITY_CATEGORIES,
} from "@/lib/mappers/opportunity.mapper";
import { useOpportunitiesList, useSavedOpportunities } from "@/hooks/queries/useOpportunities";
import { useToggleSaveOpportunity } from "@/hooks/mutations/useOpportunityMutations";
import ErrorTraits from "@/lib/traits/error.traits";

const CATEGORY_FILTERS = [
  { key: "", label: "All" },
  ...OPPORTUNITY_CATEGORIES.map((key) => ({
    key,
    label: OPPORTUNITY_CATEGORY_LABELS[key],
  })),
];

export default function OpportunitiesContent() {
  const [category, setCategory] = useState("");
  const [view, setView] = useState("all");

  const listFilters = useMemo(() => {
    const f = {};
    if (category) f.category = category;
    return f;
  }, [category]);

  const {
    opportunities,
    search,
    setSearch,
    pagination,
    isLoading,
    isError,
  } = useOpportunitiesList(listFilters);

  const { data: savedItems = [] } = useSavedOpportunities();
  const savedIds = new Set(savedItems.map((o) => o.id));
  const saveMutation = useToggleSaveOpportunity();

  const displayed = useMemo(() => {
    if (view === "saved") {
      const term = search.trim().toLowerCase();
      let rows = savedItems;
      if (category) rows = rows.filter((o) => o.category === category);
      if (term) {
        rows = rows.filter((o) =>
          `${o.title} ${o.summary} ${o.provider ?? ""}`.toLowerCase().includes(term),
        );
      }
      return rows;
    }
    return opportunities;
  }, [view, savedItems, opportunities, search, category]);

  const handleToggleSave = async (opp) => {
    const saved = opp.saved || savedIds.has(opp.id);
    try {
      await saveMutation.mutateAsync({ id: opp.id, saved });
      toast.success(saved ? "Removed from saved" : "Saved");
    } catch (error) {
      toast.error(ErrorTraits.normalize(error).message);
    }
  };

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Opportunities"
        subtitle="Free courses, internships, study notes, scholarships, and more — curated for students"
      />

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setView("all");
            setCategory("");
            pagination.setPage(1);
          }}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
            view === "all" && !category
              ? "bg-[#A51C30] text-white"
              : "bg-[#15314A]/6 text-[#6B7280] hover:text-[#15314A]"
          }`}
        >
          All
        </button>
        <button
          type="button"
          onClick={() => setView("saved")}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors inline-flex items-center gap-1 ${
            view === "saved"
              ? "bg-[#A51C30] text-white"
              : "bg-[#15314A]/6 text-[#6B7280] hover:text-[#15314A]"
          }`}
        >
          <Heart className="w-3 h-3" />
          Saved ({savedItems.length})
        </button>
        {CATEGORY_FILTERS.slice(1).map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={() => {
              setCategory((prev) => (prev === c.key ? "" : c.key));
              pagination.setPage(1);
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              category === c.key
                ? "bg-[#15314A] text-white"
                : "bg-[#15314A]/6 text-[#6B7280] hover:text-[#15314A]"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            if (view === "all") pagination.setPage(1);
          }}
          placeholder="Search opportunities…"
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#15314A]/12 text-sm outline-none focus:border-[#A51C30]/40"
        />
      </div>

      {view === "all" && isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-[#A51C30]" />
        </div>
      ) : view === "all" && isError ? (
        <p className="text-sm text-[#A51C30]">Could not load opportunities.</p>
      ) : displayed.length === 0 ? (
        <div className="dashboard-card text-center py-14">
          <Sparkles className="w-12 h-12 text-[#A51C30]/30 mx-auto mb-4" />
          <h2 className="text-lg font-bold text-[#15314A]">Nothing here yet</h2>
          <p className="mt-2 text-sm text-[#6B7280]">
            {view === "saved"
              ? "Save opportunities to find them quickly later."
              : "Check back soon for new resources."}
          </p>
        </div>
      ) : (
        <>
          <ul className="grid gap-4 sm:grid-cols-2">
            {displayed.map((opp) => {
              const isSaved = opp.saved || savedIds.has(opp.id);
              return (
                <li key={opp.id} className="dashboard-card flex flex-col">
                  {opp.coverImageUrl && (
                    <div
                      className="h-32 -mx-5 -mt-5 sm:-mx-6 sm:-mt-6 mb-4 rounded-t-xl bg-cover bg-center"
                      style={{ backgroundImage: `url(${opp.coverImageUrl})` }}
                    />
                  )}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#A51C30] bg-[#A51C30]/8 px-2 py-0.5 rounded-full">
                          {opp.categoryLabel}
                        </span>
                        {opp.isPinned && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-amber-700">
                            <Pin className="w-3 h-3" /> Pinned
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-[#15314A] mt-2">{opp.title}</h3>
                      {opp.provider && (
                        <p className="text-xs text-[#6B7280] mt-0.5">{opp.provider}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleSave(opp)}
                      disabled={saveMutation.isPending}
                      className="p-2 rounded-lg text-[#6B7280] hover:bg-[#15314A]/6 shrink-0"
                      aria-label={isSaved ? "Unsave" : "Save"}
                    >
                      <Heart
                        className={`w-4 h-4 ${isSaved ? "fill-[#A51C30] text-[#A51C30]" : ""}`}
                      />
                    </button>
                  </div>
                  <p className="text-sm text-[#4B5563] mt-3 line-clamp-3 flex-1">{opp.summary}</p>
                  <div className="mt-4 flex items-center gap-2">
                    <Link
                      href={`/dashboard/opportunities/${opp.id}`}
                      className="btn-primary px-4 py-2 text-sm"
                    >
                      <span className="relative z-10">View details</span>
                    </Link>
                    {opp.externalUrl && (
                      <a
                        href={opp.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-[#A51C30] inline-flex items-center gap-1 hover:underline"
                      >
                        Open link
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          {view === "all" && (
            <ListPager
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              onPageChange={pagination.setPage}
              suffix="opportunities"
              className="rounded-xl border border-[#15314A]/10 bg-white"
            />
          )}
        </>
      )}
    </div>
  );
}
