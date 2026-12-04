"use client";

import Link from "next/link";
import { ArrowRight, Pin, Sparkles } from "lucide-react";
import { useOpportunitiesPreview } from "@/hooks/queries/useOpportunities";
import { OPPORTUNITY_CATEGORY_LABELS } from "@/lib/mappers/opportunity.mapper";

export default function OpportunitiesOverview() {
  const { items, isLoading } = useOpportunitiesPreview({ limit: 3 });

  if (isLoading || items.length === 0) return null;

  return (
    <section className="dashboard-card">
      <div className="flex items-center justify-between gap-2 mb-3">
        <h2 className="text-sm font-bold text-[#15314A] inline-flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-[#A51C30]" />
          Opportunities
        </h2>
        <Link
          href="/dashboard/opportunities"
          className="text-xs font-semibold text-[#A51C30] inline-flex items-center gap-1 hover:underline"
        >
          See all
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>
      <ul className="space-y-2">
        {items.map((opp) => (
          <li key={opp.id}>
            <Link
              href={`/dashboard/opportunities/${opp.id}`}
              className="block py-2 border-b border-[#15314A]/6 last:border-0 hover:bg-[#15314A]/[0.02] -mx-2 px-2 rounded-lg transition-colors"
            >
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-medium text-[#15314A] truncate flex-1">
                  {opp.title}
                </p>
                {opp.isPinned && <Pin className="w-3 h-3 text-amber-600 shrink-0" />}
              </div>
              <p className="text-[10px] text-[#9CA3AF] mt-0.5">
                {OPPORTUNITY_CATEGORY_LABELS[opp.category] ?? opp.category}
                {opp.provider ? ` · ${opp.provider}` : ""}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
