"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { parseAiSearch } from "@/lib/api/services/search.service";
import { aiParseResultToFilters } from "@/lib/properties/aiSearchFilters";
import { filtersToSearchParams } from "@/lib/properties/propertiesUrl";

const PLACEHOLDER = "Search by university, area, or lifestyle…";

export default function HeroAISearch() {
  const router = useRouter();
  const inputRef = useRef(null);
  const [aiPrompt, setAiPrompt] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const navigateToProperties = (params) => {
    const qs = params.toString();
    router.push(qs ? `/properties?${qs}` : "/properties");
  };

  const handleAiSubmit = async () => {
    const trimmed = aiPrompt.trim();
    if (isSubmitting) return;

    if (!trimmed) {
      router.push("/properties");
      return;
    }

    if (trimmed.length < 3) {
      setErrorMessage("Describe your search in at least 3 characters.");
      return;
    }

    setErrorMessage("");
    setIsSubmitting(true);

    try {
      const result = await parseAiSearch(trimmed);
      const filters = aiParseResultToFilters(result, trimmed);
      const params = filtersToSearchParams(filters);
      if (!params.toString()) params.set("q", trimmed);
      navigateToProperties(params);
    } catch {
      navigateToProperties(new URLSearchParams({ q: trimmed }));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <div className="flex items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.06] p-1.5 pl-4 backdrop-blur-xl">
        <Search className="h-4 w-4 shrink-0 text-white/45" aria-hidden />
        <input
          ref={inputRef}
          value={aiPrompt}
          onChange={(e) => {
            setAiPrompt(e.target.value);
            if (errorMessage) setErrorMessage("");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAiSubmit();
            }
          }}
          placeholder={PLACEHOLDER}
          className="min-w-0 flex-1 bg-transparent py-2.5 text-[13px] text-white outline-none placeholder:text-white/40 sm:text-sm"
          aria-label="AI search"
          aria-invalid={Boolean(errorMessage)}
        />
        <button
          type="button"
          onClick={handleAiSubmit}
          disabled={isSubmitting}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#E24B61] px-4 py-2.5 text-[13px] font-semibold text-white transition-[transform,background-color] duration-160 ease-out hover:bg-[#FF5A73] active:scale-[0.97] disabled:opacity-50 sm:px-5 sm:text-sm"
        >
          {isSubmitting ? (
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          ) : null}
          Find My Home
          <span aria-hidden>→</span>
        </button>
      </div>
      {errorMessage ? (
        <p className="mt-2 px-1 text-[11px] text-[#F9A8B4]">{errorMessage}</p>
      ) : null}
    </div>
  );
}
