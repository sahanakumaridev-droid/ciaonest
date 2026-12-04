"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, BadgeCheck } from "lucide-react";
import { getFacilityIcon } from "@/lib/facilities";
import { Slider } from "@/components/ui/slider";
import {
  ROOM_TYPES,
  GENDER_OPTIONS,
  FACILITY_FILTERS,
  BUDGET_MIN,
  BUDGET_MAX,
} from "@/lib/properties/searchConstants";

function formatPKR(val) {
  if (val >= 1000) return `PKR ${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}K`;
  return `PKR ${val}`;
}

export default function PropertiesFilterPanel({
  open,
  onClose,
  filters,
  onChange,
  onApply,
  onReset,
}) {
  const [mounted, setMounted] = useState(false);
  const update = (patch) => onChange({ ...filters, ...patch });

  useEffect(() => {
    setMounted(true);
  }, []);

  useLayoutEffect(() => {
    if (open) {
      document.body.classList.add("properties-filters-open");
    } else {
      document.body.classList.remove("properties-filters-open");
    }
    return () => document.body.classList.remove("properties-filters-open");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const toggleFacility = (name) => {
    const next = filters.facilities.includes(name)
      ? filters.facilities.filter((f) => f !== name)
      : [...filters.facilities, name];
    update({ facilities: next });
  };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="properties-filter-portal" role="presentation">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="properties-filter-backdrop fixed inset-0 bg-[#0A1628]/60 backdrop-blur-sm"
            style={{ zIndex: 2147483646 }}
            onClick={onClose}
            aria-hidden
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            className="properties-filter-drawer fixed top-0 right-0 bottom-0 w-full max-w-md bg-white shadow-2xl flex flex-col"
            style={{ zIndex: 2147483647 }}
            role="dialog"
            aria-modal="true"
            aria-label="All filters"
          >
            <div className="shrink-0 flex items-center justify-between px-5 py-4 pt-[max(1rem,env(safe-area-inset-top))] sm:pt-5 border-b border-[#15314A]/10 bg-white">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A51C30]">
                  Filters
                </p>
                <h2 className="text-lg font-bold text-[#15314A] font-heading">
                  Refine your search
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-10 h-10 rounded-xl border border-[#15314A]/10 flex items-center justify-center hover:bg-[#FAFBFC] transition-colors"
                aria-label="Close filters"
              >
                <X className="w-5 h-5 text-[#15314A]" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto px-5 py-5 space-y-8 custom-scrollbar">
              <section>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#9CA3AF] mb-3">
                  Monthly budget
                </h3>
                <Slider
                  min={BUDGET_MIN}
                  max={BUDGET_MAX}
                  step={500}
                  value={filters.budget}
                  onValueChange={(value) => update({ budget: value })}
                  className="mb-3"
                />
                <div className="flex justify-between text-sm font-medium text-[#15314A]">
                  <span>{formatPKR(filters.budget[0])}</span>
                  <span>{formatPKR(filters.budget[1])}</span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {[
                    { label: "Any budget", min: BUDGET_MIN, max: BUDGET_MAX },
                    { label: "Under PKR 10K", min: BUDGET_MIN, max: 10000 },
                    { label: "PKR 10K – 25K", min: 10000, max: 25000 },
                    { label: "PKR 25K+", min: 25000, max: BUDGET_MAX },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => update({ budget: [preset.min, preset.max] })}
                      className="py-2 rounded-xl text-xs font-semibold border border-[#15314A]/12 text-[#4B5563] hover:border-[#A51C30]/40 hover:text-[#A51C30] transition-colors"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#9CA3AF] mb-3">
                  Room type
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {ROOM_TYPES.map((rt) => (
                    <button
                      key={rt.id}
                      type="button"
                      onClick={() => update({ roomType: rt.id })}
                      className={`py-3 px-3 rounded-xl text-sm font-medium border text-left transition-all ${
                        filters.roomType === rt.id
                          ? "bg-[#15314A] border-[#15314A] text-white shadow-lg shadow-[#15314A]/20"
                          : "border-[#15314A]/12 text-[#4B5563] hover:border-[#A51C30]/30"
                      }`}
                    >
                      {rt.label}
                    </button>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#9CA3AF] mb-3">
                  Accommodation for
                </h3>
                <div className="flex flex-wrap gap-2">
                  {GENDER_OPTIONS.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => update({ gender: g.id })}
                      className={`px-4 py-2.5 rounded-full text-sm font-medium border transition-all ${
                        filters.gender === g.id
                          ? "bg-[#A51C30] border-[#A51C30] text-white shadow-md shadow-[#A51C30]/25"
                          : "border-[#15314A]/12 text-[#4B5563] hover:border-[#A51C30]/30"
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </section>

              <section>
                <button
                  type="button"
                  onClick={() => update({ verifiedOnly: !filters.verifiedOnly })}
                  className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${
                    filters.verifiedOnly
                      ? "bg-emerald-50 border-emerald-200"
                      : "border-[#15314A]/12 hover:border-emerald-300/50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        filters.verifiedOnly ? "bg-emerald-600" : "bg-[#15314A]/5"
                      }`}
                    >
                      <BadgeCheck
                        className={`w-5 h-5 ${filters.verifiedOnly ? "text-white" : "text-emerald-600"}`}
                      />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-semibold text-[#15314A]">Verified only</p>
                      <p className="text-xs text-[#6B7280]">CNIC-checked landlords</p>
                    </div>
                  </div>
                  <div
                    className={`w-11 h-6 rounded-full transition-colors relative ${
                      filters.verifiedOnly ? "bg-emerald-600" : "bg-[#15314A]/15"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${
                        filters.verifiedOnly ? "left-[22px]" : "left-0.5"
                      }`}
                    />
                  </div>
                </button>
              </section>

              <section>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#9CA3AF] mb-3">
                  Facilities
                </h3>
                <div className="flex flex-wrap gap-2">
                  {FACILITY_FILTERS.map((f) => {
                    const Icon = getFacilityIcon(f);
                    return (
                    <button
                      key={f}
                      type="button"
                      onClick={() => toggleFacility(f)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium border transition-all ${
                        filters.facilities.includes(f)
                          ? "bg-[#15314A]/10 border-[#15314A]/30 text-[#15314A]"
                          : "border-[#15314A]/10 text-[#6B7280] hover:border-[#A51C30]/25"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      {f}
                    </button>
                    );
                  })}
                </div>
              </section>
            </div>

            <div className="shrink-0 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] border-t border-[#15314A]/10 flex gap-3 bg-[#FAFBFC]">
              <button
                type="button"
                onClick={onReset}
                className="flex-1 py-3 rounded-xl text-sm font-semibold text-[#15314A] border border-[#15314A]/15 hover:bg-white transition-colors"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => {
                  onApply?.();
                  onClose();
                }}
                className="flex-[1.4] btn-primary py-3 text-sm"
              >
                <span className="btn-shimmer" />
                <span className="relative z-10">Show results</span>
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
