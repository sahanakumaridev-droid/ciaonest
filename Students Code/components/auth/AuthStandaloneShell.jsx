"use client";

import { ArrowLeft } from "lucide-react";

export default function AuthStandaloneShell({
  title,
  subtitle,
  backHref = "/",
  backLabel = "Back to home",
  children,
}) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#0A0F1A]">
      <div className="absolute inset-0 bg-[#0A0F1A]/80 backdrop-blur-lg pointer-events-none" />
      <div className="hidden sm:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(500px,90vw)] h-[min(500px,90vw)] rounded-full bg-[#A51C30]/10 blur-[120px] pointer-events-none" />

      <div className="relative w-full max-w-md z-10">
        <div className="rounded-2xl sm:rounded-3xl overflow-hidden bg-[#0F1923] border border-white/[0.08] shadow-[0_25px_60px_rgba(0,0,0,0.5)]">
          <div className="h-[2px] bg-gradient-to-r from-transparent via-[#A51C30] to-transparent" />
          <div className="px-6 sm:px-8 pt-6 pb-8">
            <a
              href={backHref}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/40 hover:text-[#C93A4E] mb-6 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {backLabel}
            </a>
            <div className="text-center mb-6">
              <h1 className="text-xl sm:text-2xl font-bold text-white">{title}</h1>
              <p className="text-white/35 text-sm mt-2">{subtitle}</p>
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
