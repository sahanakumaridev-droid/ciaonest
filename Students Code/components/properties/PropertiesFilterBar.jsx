"use client";

import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  GraduationCap,
  MapPin,
  ChevronDown,
  SlidersHorizontal,
  X,
  Check,
  Banknote,
} from "lucide-react";
import AnchoredDropdown from "@/components/ui/AnchoredDropdown";
import PropertiesFilterPanel from "@/components/properties/PropertiesFilterPanel";
import { useAreaFilterOptions } from "@/hooks/queries/useAreaFilterOptions";
import {
  UNIVERSITIES,
  SORT_OPTIONS,
  BUDGET_MIN,
  BUDGET_MAX,
  DEFAULT_BUDGET,
  isBudgetFiltered,
  parseBudgetParam,
} from "@/lib/properties/searchConstants";

function formatPKR(val) {
  if (val >= 1000) return `PKR ${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}K`;
  return `PKR ${val}`;
}

function budgetLabel(budget) {
  if (!isBudgetFiltered(budget)) return "Any budget";
  return `${formatPKR(budget[0])} – ${formatPKR(budget[1])}`;
}

export default function PropertiesFilterBar({
  filters,
  onChange,
  onReset,
  onPanelOpenChange,
  universityOptions = [],
}) {
  const [panelOpen, setPanelOpen] = useState(false);
  const { data: areaOptions = [], isLoading: areasLoading } = useAreaFilterOptions({
    city: filters.city,
  });

  const setPanel = (open) => {
    setPanelOpen(open);
    onPanelOpenChange?.(open);
  };
  const [uniOpen, setUniOpen] = useState(false);
  const [uniSearch, setUniSearch] = useState("");
  const [budgetOpen, setBudgetOpen] = useState(false);
  const [areaOpen, setAreaOpen] = useState(false);

  const uniTriggerRef = useRef(null);
  const uniPanelRef = useRef(null);
  const uniContainerRef = useRef(null);
  const budgetTriggerRef = useRef(null);
  const budgetPanelRef = useRef(null);
  const budgetContainerRef = useRef(null);
  const areaAnchorRef = useRef(null);
  const areaPanelRef = useRef(null);
  const areaContainerRef = useRef(null);

  const useApiUniversities = universityOptions.length > 0;

  const filteredUniversities = useMemo(() => {
    const q = uniSearch.toLowerCase();
    if (useApiUniversities) {
      return universityOptions.filter((u) => u.searchText.includes(q));
    }
    return UNIVERSITIES.filter((u) => u.toLowerCase().includes(q));
  }, [uniSearch, universityOptions, useApiUniversities]);

  const universityLabel = useMemo(() => {
    if (filters.universityId && useApiUniversities) {
      const match = universityOptions.find(
        (u) => String(u.id) === String(filters.universityId)
      );
      return match?.shortLabel ?? "University";
    }
    if (filters.university) return filters.university.split(" - ")[0];
    return null;
  }, [filters.universityId, filters.university, universityOptions, useApiUniversities]);

  const filteredAreas = useMemo(() => {
    const q = filters.area.trim().toLowerCase();
    if (!q) return areaOptions.slice(0, 8);
    return areaOptions
      .filter((a) => a.searchText.includes(q) || a.label.toLowerCase().includes(q))
      .slice(0, 8);
  }, [filters.area, areaOptions]);

  const activeFilterCount = useMemo(() => {
    let n = 0;
    if (filters.keyword) n++;
    if (filters.university || filters.universityId) n++;
    if (filters.area) n++;
    if (isBudgetFiltered(filters.budget)) n++;
    if (filters.roomType !== "all") n++;
    if (filters.gender !== "all") n++;
    if (filters.verifiedOnly) n++;
    n += filters.facilities.length;
    return n;
  }, [filters]);

  const update = useCallback(
    (patch) => onChange({ ...filters, ...patch }),
    [filters, onChange]
  );

  const activeChips = useMemo(() => {
    const chips = [];
    if (filters.keyword) {
      chips.push({
        key: "keyword",
        label: `"${filters.keyword}"`,
        clear: () => update({ keyword: "" }),
      });
    }
    if (filters.university || filters.universityId) {
      chips.push({
        key: "university",
        label: universityLabel ?? "University",
        clear: () => update({ university: "", universityId: "" }),
      });
    }
    if (filters.area || filters.city) {
      const label = filters.area
        ? filters.city
          ? `${filters.area}, ${filters.city}`
          : filters.area.split(",")[0]
        : filters.city;
      chips.push({
        key: "area",
        label,
        clear: () => update({ area: "", city: "" }),
      });
    }
    if (isBudgetFiltered(filters.budget)) {
      chips.push({
        key: "budget",
        label: budgetLabel(filters.budget),
        clear: () => update({ budget: [...DEFAULT_BUDGET] }),
      });
    }
    if (filters.roomType !== "all") {
      chips.push({
        key: "room",
        label: filters.roomType,
        clear: () => update({ roomType: "all" }),
      });
    }
    if (filters.gender !== "all") {
      chips.push({
        key: "gender",
        label: filters.gender,
        clear: () => update({ gender: "all" }),
      });
    }
    if (filters.verifiedOnly) {
      chips.push({
        key: "verified",
        label: "Verified",
        clear: () => update({ verifiedOnly: false }),
      });
    }
    filters.facilities.forEach((f) => {
      chips.push({
        key: `f-${f}`,
        label: f,
        clear: () => update({ facilities: filters.facilities.filter((x) => x !== f) }),
      });
    });
    return chips;
  }, [filters, update]);

  useEffect(() => {
    const handler = (e) => {
      const inside = (ref, panel) =>
        ref.current?.contains(e.target) || panel.current?.contains(e.target);
      if (!inside(uniContainerRef, uniPanelRef)) setUniOpen(false);
      if (!inside(budgetContainerRef, budgetPanelRef)) setBudgetOpen(false);
      if (!inside(areaContainerRef, areaPanelRef)) setAreaOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <>
      <div className="properties-toolbar">
        <div className="properties-toolbar__inner">
          {/* Search */}
          <label className="properties-toolbar__field properties-toolbar__field--search">
            <Search className="w-[18px] h-[18px] text-[#A51C30] shrink-0" />
            <input
              type="search"
              placeholder="Search properties…"
              value={filters.keyword}
              onChange={(e) => update({ keyword: e.target.value })}
              className="properties-toolbar__input"
            />
            {filters.keyword && (
              <button
                type="button"
                onClick={() => update({ keyword: "" })}
                className="properties-toolbar__clear"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </label>

          <span className="properties-toolbar__sep hidden md:block" />

          {/* University */}
          <div ref={uniContainerRef} className="properties-toolbar__field-wrap hidden sm:block">
            <button
              ref={uniTriggerRef}
              type="button"
              onClick={() => setUniOpen((o) => !o)}
              className={`properties-toolbar__pill ${filters.university || filters.universityId ? "properties-toolbar__pill--active" : ""}`}
            >
              <GraduationCap className="w-4 h-4 shrink-0" />
              <span className="truncate max-w-[120px] lg:max-w-[160px]">
                {universityLabel ?? "University"}
              </span>
              <ChevronDown className={`w-3.5 h-3.5 opacity-50 shrink-0 ${uniOpen ? "rotate-180" : ""}`} />
            </button>
            <AnchoredDropdown
              open={uniOpen}
              anchorRef={uniTriggerRef}
              panelRef={uniPanelRef}
              className="rounded-xl border border-[#15314A]/10 bg-white shadow-2xl overflow-hidden"
              minWidth={300}
            >
              <div className="p-2.5 border-b border-[#15314A]/8">
                <input
                  type="text"
                  placeholder="Search university…"
                  value={uniSearch}
                  onChange={(e) => setUniSearch(e.target.value)}
                  className="w-full rounded-lg border border-[#15314A]/10 px-3 py-2 text-sm outline-none focus:border-[#A51C30]/40"
                />
              </div>
              <div className="max-h-52 overflow-y-auto py-1 custom-scrollbar">
                <button
                  type="button"
                  onClick={() => {
                    update({ university: "", universityId: "" });
                    setUniOpen(false);
                  }}
                  className="w-full px-3 py-2 text-sm text-[#6B7280] hover:bg-[#FAFBFC] text-left"
                >
                  All universities
                </button>
                {filteredUniversities.map((uni) => {
                  const isApi = useApiUniversities && typeof uni === "object";
                  const key = isApi ? uni.id : uni;
                  const label = isApi ? uni.label : uni;
                  const active = isApi
                    ? String(filters.universityId) === String(uni.id)
                    : filters.university === uni;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        if (isApi) {
                          update({
                            universityId: String(uni.id),
                            university: uni.label,
                          });
                        } else {
                          update({ university: uni, universityId: "" });
                        }
                        setUniOpen(false);
                        setUniSearch("");
                      }}
                      className={`w-full flex items-center gap-2 px-3 py-2 text-sm text-left hover:bg-[#FAFBFC] ${
                        active ? "text-[#A51C30] font-semibold" : "text-[#15314A]"
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5" />}
                      <span className="truncate">{label}</span>
                    </button>
                  );
                })}
              </div>
            </AnchoredDropdown>
          </div>

          {/* Location */}
          <div ref={areaContainerRef} className="properties-toolbar__field-wrap hidden md:block">
            <div
              ref={areaAnchorRef}
              className={`properties-toolbar__pill properties-toolbar__pill--input ${filters.area ? "properties-toolbar__pill--active" : ""}`}
            >
              <MapPin className="w-4 h-4 shrink-0" />
              <input
                type="text"
                placeholder={areasLoading ? "Loading areas…" : "Location"}
                value={filters.area}
                disabled={areasLoading}
                onChange={(e) => {
                  update({ area: e.target.value });
                  setAreaOpen(true);
                }}
                onFocus={() => setAreaOpen(true)}
                className="properties-toolbar__input-inline"
              />
            </div>
            <AnchoredDropdown
              open={areaOpen && !areasLoading && (filteredAreas.length > 0 || filters.area.trim())}
              anchorRef={areaAnchorRef}
              panelRef={areaPanelRef}
              className="rounded-xl border border-[#15314A]/10 bg-white shadow-2xl py-1"
            >
              {filteredAreas.length === 0 ? (
                <div className="px-3 py-2.5 text-sm text-[#6B7280]">
                  {filters.area.trim() ? "No matching areas" : "No areas available"}
                </div>
              ) : (
                filteredAreas.map((area) => (
                  <button
                    key={area.id}
                    type="button"
                    onClick={() => {
                      update({ area: area.name, city: area.city });
                      setAreaOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-[#15314A] hover:bg-[#FAFBFC] text-left"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#9CA3AF]" />
                    {area.label}
                  </button>
                ))
              )}
            </AnchoredDropdown>
          </div>

          {/* Budget */}
          <div ref={budgetContainerRef} className="properties-toolbar__field-wrap hidden lg:block">
            <button
              ref={budgetTriggerRef}
              type="button"
              onClick={() => setBudgetOpen((o) => !o)}
              className={`properties-toolbar__pill ${isBudgetFiltered(filters.budget) ? "properties-toolbar__pill--active" : ""}`}
            >
              <Banknote className="w-4 h-4 shrink-0" />
              <span>{budgetLabel(filters.budget)}</span>
              <ChevronDown className={`w-3.5 h-3.5 opacity-50 ${budgetOpen ? "rotate-180" : ""}`} />
            </button>
            <AnchoredDropdown
              open={budgetOpen}
              anchorRef={budgetTriggerRef}
              panelRef={budgetPanelRef}
              className="rounded-xl border border-[#15314A]/10 bg-white shadow-2xl p-3"
              minWidth={240}
            >
              <p className="text-xs font-semibold text-[#15314A] mb-2">Rent presets</p>
              {[
                { label: "Any budget", min: BUDGET_MIN, max: BUDGET_MAX },
                { label: "Under PKR 10K", min: BUDGET_MIN, max: 10000 },
                { label: "PKR 10K – 25K", min: 10000, max: 25000 },
                { label: "PKR 25K+", min: 25000, max: BUDGET_MAX },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    update({ budget: [p.min, p.max] });
                    setBudgetOpen(false);
                  }}
                  className="w-full px-3 py-2 rounded-lg text-sm text-left text-[#15314A] hover:bg-[#FAFBFC] mb-0.5 last:mb-0"
                >
                  {p.label}
                </button>
              ))}
            </AnchoredDropdown>
          </div>

          {/* All filters */}
          <button
            type="button"
            onClick={() => setPanel(true)}
            className="properties-toolbar__filters-btn"
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="properties-toolbar__badge">{activeFilterCount}</span>
            )}
          </button>
        </div>

        {/* Active chips — only user-applied filters */}
        <AnimatePresence>
          {activeChips.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="properties-toolbar__chips"
            >
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.clear}
                  className="properties-toolbar__chip"
                >
                  {chip.label}
                  <X className="w-3 h-3 opacity-60" />
                </button>
              ))}
              <button type="button" onClick={onReset} className="properties-toolbar__clear-all">
                Clear all
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <PropertiesFilterPanel
        open={panelOpen}
        onClose={() => setPanel(false)}
        filters={filters}
        onChange={onChange}
        onReset={onReset}
        onApply={() => setPanel(false)}
      />
    </>
  );
}

export function PropertiesSortSelect({ filters, onChange, className = "" }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const containerRef = useRef(null);

  const sortLabel = SORT_OPTIONS.find((s) => s.id === filters.sort)?.label ?? "Sort";

  useEffect(() => {
    const handler = (e) => {
      if (
        !containerRef.current?.contains(e.target) &&
        !panelRef.current?.contains(e.target)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 max-w-[9.5rem] sm:max-w-none px-3 py-2 rounded-xl text-xs font-semibold text-[#15314A] bg-white border border-[#15314A]/10 hover:border-[#A51C30]/30 shadow-sm"
      >
        <span className="truncate">{sortLabel}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-[#9CA3AF] ${open ? "rotate-180" : ""}`} />
      </button>
      <AnchoredDropdown
        open={open}
        anchorRef={triggerRef}
        panelRef={panelRef}
        className="rounded-xl border border-[#15314A]/10 bg-white shadow-xl py-1 min-w-[200px]"
      >
        {SORT_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => {
              onChange({ ...filters, sort: opt.id });
              setOpen(false);
            }}
            className={`w-full px-4 py-2.5 text-sm text-left hover:bg-[#FAFBFC] ${
              filters.sort === opt.id ? "text-[#A51C30] font-semibold" : "text-[#15314A]"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </AnchoredDropdown>
    </div>
  );
}
