"use client";

import Link from "next/link";
import Image from "next/image";
import { Sparkles, ArrowRight, BadgeCheck, Loader2 } from "lucide-react";
import { useRecommendedProperties } from "@/hooks/queries/useRecommendedProperties";

export default function AIRecommendations({ savedIds = [], limit = 3 }) {
  const { data: recommendations = [], isLoading } = useRecommendedProperties({
    savedIds,
    limit,
  });

  if (isLoading) {
    return (
      <section className="dashboard-card flex justify-center py-10">
        <Loader2 className="w-6 h-6 animate-spin text-[#A51C30]" />
      </section>
    );
  }

  if (!recommendations.length) return null;

  return (
    <section className="dashboard-card">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A51C30] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            AI picks for you
          </p>
          <h2 className="text-lg font-bold text-[#15314A] font-heading mt-1">
            Recommended near campus
          </h2>
          <p className="text-xs text-[#6B7280] mt-0.5">
            Based on your university, budget, and verified listings
          </p>
        </div>
        <Link
          href="/properties"
          className="text-xs font-semibold text-[#A51C30] hover:underline shrink-0 inline-flex items-center gap-1"
        >
          See all
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {recommendations.map((p) => (
          <Link
            key={p.id}
            href={p.slug ? `/properties/${p.slug}` : `/properties`}
            className="flex gap-3 p-3 rounded-xl border border-[#15314A]/10 bg-[#FAFBFC] hover:border-[#A51C30]/25 hover:shadow-md transition-all"
          >
            <div className="relative w-16 h-16 rounded-lg overflow-hidden shrink-0">
              <Image src={p.image} alt="" fill className="object-cover" sizes="64px" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#15314A] line-clamp-2 leading-snug">
                {p.title}
              </p>
              <p className="text-xs text-[#A51C30] font-bold mt-1">
                PKR {p.rent.toLocaleString()}/mo
              </p>
              {p.verified && (
                <span className="inline-flex items-center gap-0.5 text-[10px] text-emerald-700 mt-1">
                  <BadgeCheck className="w-3 h-3" />
                  Verified
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
