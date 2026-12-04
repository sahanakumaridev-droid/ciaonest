"use client";

import Link from "next/link";
import { ArrowRight, HelpCircle, Building2 } from "lucide-react";

export default function PropertiesCTA() {
  return (
    <section
      className="py-16 sm:py-20 relative overflow-hidden border-t border-[#15314A]/10"
      style={{
        background:
          "linear-gradient(135deg, #15314A 0%, #1E4A6E 50%, #15314A 100%)",
      }}
    >
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-8 left-8 w-64 h-64 bg-[#A51C30]/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-8 right-8 w-80 h-80 bg-[#1E4A6E]/25 rounded-full blur-3xl animate-float-slow" />
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C93A4E] mb-3">
          Need help choosing?
        </p>
        <h2 className="text-2xl sm:text-3xl font-bold text-white font-heading leading-tight">
          Post a listing or{" "}
          <span className="gradient-text">talk to our team</span>
        </h2>
        <p className="mt-3 text-white/60 text-sm sm:text-base max-w-lg mx-auto leading-relaxed">
          Landlords can list verified accommodation. Students can get guidance on
          areas near campus, budgets, and booking safely on CiaoNest.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/contact" className="btn-primary px-6 py-3 text-sm w-full sm:w-auto justify-center">
            <span className="btn-shimmer" />
            <Building2 className="w-4 h-4 relative z-10" />
            <span className="relative z-10">Post a listing</span>
          </Link>
          <Link
            href="/help"
            className="w-full sm:w-auto px-6 py-3 text-sm font-medium text-white/85 border border-white/20 rounded-xl hover:bg-white/5 transition-colors inline-flex items-center justify-center gap-2"
          >
            <HelpCircle className="w-4 h-4" />
            Help Center
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
