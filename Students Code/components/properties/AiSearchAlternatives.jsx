"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles, Loader2 } from "lucide-react";
import { recommendListings } from "@/lib/api/services/ai.service";
import { mapPropertyListingCard } from "@/lib/mappers/property.mapper";
import PropertyListCard from "@/components/properties/PropertyListCard";

export default function AiSearchAlternatives({ filters, onReset }) {
  const [state, setState] = useState({ loading: true, message: "", items: [] });

  useEffect(() => {
    let cancelled = false;
    setState({ loading: true, message: "", items: [] });

    const payload = {
      keyword: filters.keyword || null,
      city: filters.city || null,
      area: filters.area || null,
      universityId: filters.universityId ? Number(filters.universityId) : null,
      university: filters.university || null,
      minRent: Array.isArray(filters.budget) ? filters.budget[0] : null,
      maxRent: Array.isArray(filters.budget) ? filters.budget[1] : null,
      roomType: filters.roomType && filters.roomType !== "all" ? filters.roomType : null,
      gender: filters.gender && filters.gender !== "all" ? filters.gender : null,
      facilities: filters.facilities || [],
    };

    recommendListings(payload)
      .then((data) => {
        if (cancelled) return;
        const items = (data.items || [])
          .map((row) => ({
            ...row,
            property: mapPropertyListingCard(row.property),
          }))
          .filter((row) => row.property);
        setState({
          loading: false,
          message: data.message || "We couldn't find an exact match.",
          items,
        });
      })
      .catch(() => {
        if (cancelled) return;
        setState({
          loading: false,
          message: "We couldn't find an exact match. Try clearing filters or searching a nearby area.",
          items: [],
        });
      });

    return () => {
      cancelled = true;
    };
  }, [filters]);

  return (
    <div className="properties-empty !py-8 px-4">
      <Sparkles className="w-8 h-8 text-[#A51C30] mb-3 mx-auto" />
      <h2 className="text-lg font-bold text-[#15314A]">We couldn&apos;t find an exact match</h2>
      {state.loading ? (
        <div className="mt-6 flex flex-col items-center gap-3" aria-live="polite">
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#A51C30] animate-bounce [animation-duration:0.7s]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#A51C30] animate-bounce [animation-duration:0.7s] [animation-delay:80ms]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#C93A4E] animate-bounce [animation-duration:0.7s] [animation-delay:160ms]" />
          </div>
          <p className="text-sm text-[#6B7280] inline-flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            Finding relevant available listings…
          </p>
        </div>
      ) : (
        <>
          <p className="mt-2 text-sm text-[#6B7280] leading-relaxed">{state.message}</p>
          {state.items.length > 0 && (
            <div className="mt-6 space-y-3 text-left">
              <p className="text-xs font-bold uppercase tracking-wide text-[#A51C30]">
                AI found these alternatives for you
              </p>
              {state.items.map((row) => (
                <div key={row.property.id} className="rounded-2xl border border-[#15314A]/10 overflow-hidden bg-white">
                  <div className="flex items-center justify-between gap-2 px-3 py-2 bg-[#15314A]/[0.04]">
                    <span className="text-xs font-bold text-[#15314A]">
                      {row.matchPercent}% · {row.band}
                    </span>
                  </div>
                  <PropertyListCard property={row.property} onSelect={() => {}} />
                  <ul className="px-3 pb-3 text-[11px] text-[#6B7280] space-y-0.5">
                    {(row.reasons || []).map((reason) => (
                      <li key={reason}>• {reason}</li>
                    ))}
                  </ul>
                  {row.explanation && (
                    <p className="px-3 pb-3 text-[11px] text-[#15314A]/80 leading-relaxed">{row.explanation}</p>
                  )}
                  {row.property.slug && (
                    <Link
                      href={`/property/${row.property.slug}`}
                      className="block px-3 pb-3 text-xs font-bold text-[#A51C30]"
                    >
                      View listing
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
          <button type="button" onClick={onReset} className="mt-5 btn-primary px-5 py-2.5 text-sm">
            <span className="btn-shimmer" />
            <span className="relative z-10">Clear filters</span>
          </button>
        </>
      )}
    </div>
  );
}
