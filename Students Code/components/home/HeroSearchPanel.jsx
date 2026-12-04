"use client";

import HeroClassicSearch from "@/components/home/HeroClassicSearch";
import HeroAISearch from "@/components/home/HeroAISearch";

export default function HeroSearchPanel() {
  return (
    <div className="relative mx-auto w-full max-w-5xl overflow-visible rounded-xl sm:rounded-2xl">
      <div className="absolute inset-0 bg-[#15314A]/70 backdrop-blur-xl rounded-xl sm:rounded-2xl pointer-events-none shadow-[0_8px_32px_rgba(0,0,0,0.3)]" />

      <div className="relative divide-y divide-white/10 overflow-visible">
        <HeroAISearch />
        <HeroClassicSearch />
      </div>
    </div>
  );
}
