"use client";

import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  MapPin,
  GraduationCap,
  ChevronDown,
  Check,
} from "lucide-react";
import { Slider } from "@/components/ui/slider";
import AnchoredDropdown from "@/components/ui/AnchoredDropdown";
import { useAuth } from "@/context/AuthContext";
import { useStudentData } from "@/context/StudentDataContext";
import { useHeroSearchOptions } from "@/hooks/queries/useHeroSearchOptions";
import { buildHeroSearchUrl } from "@/lib/home/buildHeroSearchUrl";
import { mergeLastSearch, saveLastSearchForUser } from "@/lib/dashboard/lastSearchStorage";
import { useListboxKeyboard } from "@/hooks/useListboxKeyboard";

function UniversityDropdown({ options, selectedLabel, onSelect, disabled }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef(null);
  const panelRef = useRef(null);
  const searchInputRef = useRef(null);
  const triggerRef = useRef(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return options.filter((o) => o.searchText.includes(q) || o.label.toLowerCase().includes(q));
  }, [options, search]);

  const selectUniversity = useCallback(
    (opt) => {
      onSelect(opt);
      setOpen(false);
      setSearch("");
      triggerRef.current?.focus();
    },
    [onSelect],
  );

  const { highlightIndex, optionRefs, handleListKeyDown, openFromTrigger, setHighlightIndex } =
    useListboxKeyboard({
      open,
      setOpen,
      items: filtered,
      onSelect: selectUniversity,
      resetKey: search,
    });

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        containerRef.current?.contains(e.target) ||
        panelRef.current?.contains(e.target)
      ) {
        return;
      }
      setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (open) requestAnimationFrame(() => searchInputRef.current?.focus());
  }, [open]);

  const dropdownPanelClass =
    "rounded-xl overflow-hidden bg-[#15314A]/98 backdrop-blur-xl border border-white/[0.08] shadow-[0_16px_48px_rgba(0,0,0,0.45)]";

  return (
    <div ref={containerRef} className="min-w-0 flex-1 lg:flex-[1.35] group relative z-20">
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={(e) => {
          if (!open) openFromTrigger(e);
          else if (e.key === "Escape") {
            e.preventDefault();
            setOpen(false);
          }
        }}
        className="w-full h-full min-h-[42px] sm:min-h-[44px] flex items-center gap-2 sm:gap-2.5 bg-white/[0.07] hover:bg-white/[0.12] focus-visible:bg-white/[0.14] rounded-xl px-3 py-2.5 transition-all duration-300 border border-transparent focus-visible:border-[#A51C30]/40 focus-visible:shadow-[0_0_0_3px_rgba(165,28,48,0.15)] outline-none disabled:opacity-50"
      >
        <GraduationCap className="w-5 h-5 text-white/85 shrink-0" />
        <span className="text-sm font-medium truncate flex-1 text-left text-white">
          {selectedLabel || "Select university..."}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-white/80 transition-transform duration-300 shrink-0 ${open ? "rotate-180" : ""}`}
        />
      </button>

      <AnchoredDropdown open={open} anchorRef={triggerRef} panelRef={panelRef} className={dropdownPanelClass}>
        <div className="p-2 border-b border-white/[0.06]">
          <input
            ref={searchInputRef}
            type="text"
            role="searchbox"
            placeholder="Search university..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              handleListKeyDown(e);
              e.stopPropagation();
            }}
            className="w-full bg-white/[0.06] rounded-lg px-3 py-2.5 text-sm text-white placeholder:text-white/80 outline-none focus:bg-white/[0.1] transition-colors"
          />
        </div>
        <div role="listbox" className="max-h-52 overflow-y-auto overflow-x-hidden py-1 custom-scrollbar">
          {filtered.length === 0 ? (
            <div className="px-4 py-3 text-white/70 text-sm text-center">No universities found</div>
          ) : (
            filtered.map((opt, index) => {
              const isHighlighted = index === highlightIndex;
              const isSelected = selectedLabel === opt.label;
              return (
                <button
                  key={opt.id}
                  ref={(el) => {
                    optionRefs.current[index] = el;
                  }}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setHighlightIndex(index)}
                  onClick={() => selectUniversity(opt)}
                  className={`w-full flex items-center gap-2 px-3 py-2.5 text-sm text-left transition-all duration-200 ${
                    isHighlighted
                      ? "bg-white/[0.12] text-white"
                      : "text-white/85 hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#C93A4E] shrink-0" />}
                  <span className={`truncate min-w-0 ${isSelected ? "font-medium" : ""}`}>
                    {opt.label}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </AnchoredDropdown>
    </div>
  );
}

function AreaAutocomplete({ options, value, onChange, disabled, isLoading }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const panelRef = useRef(null);
  const anchorRef = useRef(null);
  const inputRef = useRef(null);

  const filtered = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!q) return options.slice(0, 8);
    return options
      .filter((a) => a.searchText?.includes(q) || a.label.toLowerCase().includes(q))
      .slice(0, 8);
  }, [options, value]);

  const selectArea = useCallback(
    (area) => {
      onChange(area.label);
      setOpen(false);
      inputRef.current?.focus();
    },
    [onChange],
  );

  const { highlightIndex, optionRefs, handleListKeyDown, setHighlightIndex } = useListboxKeyboard({
    open,
    setOpen,
    items: filtered,
    onSelect: selectArea,
    resetKey: value,
  });

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        containerRef.current?.contains(e.target) ||
        panelRef.current?.contains(e.target)
      ) {
        return;
      }
      setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const dropdownPanelClass =
    "rounded-xl overflow-hidden bg-[#15314A]/98 backdrop-blur-xl border border-white/[0.08] shadow-[0_16px_48px_rgba(0,0,0,0.45)]";

  const onInputKeyDown = (e) => {
    if (filtered.length === 0) {
      if (e.key === "Escape") setOpen(false);
      return;
    }
    if (
      e.key === "ArrowDown" ||
      e.key === "ArrowUp" ||
      e.key === "Enter" ||
      e.key === "Home" ||
      e.key === "End"
    ) {
      if (!open) setOpen(true);
      handleListKeyDown(e);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="min-w-0 flex-1 group relative z-20">
      <div
        ref={anchorRef}
        className="flex items-center gap-2 sm:gap-2.5 min-h-[42px] sm:min-h-[44px] bg-white/[0.07] hover:bg-white/[0.12] focus-within:bg-white/[0.14] rounded-xl px-3 py-2.5 transition-all duration-300 border border-transparent focus-within:border-[#A51C30]/40 focus-within:shadow-[0_0_0_3px_rgba(165,28,48,0.15)]"
      >
        <MapPin className="w-5 h-5 text-white/85 shrink-0" />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={open && filtered.length > 0}
          aria-autocomplete="list"
          disabled={disabled}
          placeholder={isLoading ? "Loading areas…" : "Area or city..."}
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onInputKeyDown}
          className="bg-transparent text-white placeholder:text-white/80 w-full min-w-0 outline-none text-sm font-medium disabled:opacity-50"
        />
      </div>

      <AnchoredDropdown
        open={open && !isLoading && (filtered.length > 0 || value.trim())}
        anchorRef={anchorRef}
        panelRef={panelRef}
        className={dropdownPanelClass}
      >
        {filtered.length === 0 ? (
          <div className="px-4 py-3 text-white/70 text-sm text-center">
            {value.trim() ? "No matching areas" : "No areas available"}
          </div>
        ) : (
        <div
          role="listbox"
          className="max-h-48 overflow-y-auto overflow-x-hidden py-1 custom-scrollbar"
          onKeyDown={handleListKeyDown}
        >
          {filtered.map((area, index) => {
            const isHighlighted = index === highlightIndex;
            return (
              <button
                key={area.id}
                type="button"
                role="option"
                aria-selected={value === area.label}
                onMouseEnter={() => setHighlightIndex(index)}
                onClick={() => selectArea(area)}
                className={`w-full flex items-center gap-2 px-3 py-2.5 text-sm text-left transition-all duration-200 ${
                  isHighlighted
                    ? "bg-white/[0.12] text-white"
                    : "text-white/85 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                <MapPin className="w-3.5 h-3.5 text-white/70 shrink-0" />
                <span className="truncate min-w-0">{area.label}</span>
              </button>
            );
          })}
        </div>
        )}
      </AnchoredDropdown>
    </div>
  );
}

function BudgetSlider({ range, onRangeChange, disabled }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const panelRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        containerRef.current?.contains(e.target) ||
        panelRef.current?.contains(e.target)
      ) {
        return;
      }
      setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const formatPKR = (val) => {
    if (val >= 1000) return `PKR ${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}K`;
    return `PKR ${val}`;
  };

  const presetOptions = [
    { label: "Budget", min: 1000, max: 10000 },
    { label: "Mid", min: 10000, max: 25000 },
    { label: "Premium", min: 25000, max: 60000 },
  ];

  const selectPreset = useCallback(
    (preset) => onRangeChange([preset.min, preset.max]),
    [onRangeChange],
  );

  const { highlightIndex, optionRefs, handleListKeyDown, openFromTrigger, setHighlightIndex } =
    useListboxKeyboard({
      open,
      setOpen,
      items: presetOptions,
      onSelect: selectPreset,
    });

  const dropdownPanelClass =
    "rounded-xl overflow-hidden bg-[#15314A]/98 backdrop-blur-xl border border-white/[0.08] shadow-[0_16px_48px_rgba(0,0,0,0.45)]";

  return (
    <div ref={containerRef} className="min-w-0 flex-1 lg:flex-[0.85] lg:max-w-[240px] group relative z-20">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="listbox"
        disabled={disabled}
        onClick={() => setOpen(!open)}
        onKeyDown={(e) => {
          if (!open) openFromTrigger(e);
          else handleListKeyDown(e);
        }}
        className="w-full h-full min-h-[42px] sm:min-h-[44px] flex items-center gap-2 sm:gap-2.5 bg-white/[0.07] hover:bg-white/[0.12] focus-visible:bg-white/[0.14] rounded-xl px-3 py-2.5 transition-all duration-300 border border-transparent focus-visible:border-[#A51C30]/40 focus-visible:shadow-[0_0_0_3px_rgba(165,28,48,0.15)] outline-none disabled:opacity-50"
      >
        <svg
          className="w-5 h-5 text-white/85 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="4" y1="21" x2="4" y2="14" />
          <line x1="4" y1="10" x2="4" y2="3" />
          <line x1="12" y1="21" x2="12" y2="12" />
          <line x1="12" y1="8" x2="12" y2="3" />
          <line x1="20" y1="21" x2="20" y2="16" />
          <line x1="20" y1="12" x2="20" y2="3" />
          <line x1="1" y1="14" x2="7" y2="14" />
          <line x1="9" y1="8" x2="15" y2="8" />
          <line x1="17" y1="16" x2="23" y2="16" />
        </svg>
        <span className="text-sm font-medium text-white flex-1 text-left truncate whitespace-nowrap">
          {formatPKR(range[0])} — {formatPKR(range[1])}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-white/80 transition-transform duration-300 shrink-0 ${open ? "rotate-180" : ""}`}
        />
      </button>

      <AnchoredDropdown
        open={open}
        anchorRef={triggerRef}
        panelRef={panelRef}
        className={`${dropdownPanelClass} p-4`}
        minWidth={280}
      >
        <div onKeyDown={handleListKeyDown}>
          <div className="flex items-center justify-between mb-4 gap-2">
            <span className="text-white/80 text-xs font-medium shrink-0">Monthly Rent</span>
            <span className="text-white text-sm font-semibold text-right truncate">
              PKR {range[0].toLocaleString()} — PKR {range[1].toLocaleString()}
            </span>
          </div>

          <Slider
            min={1000}
            max={60000}
            step={500}
            value={range}
            onValueChange={onRangeChange}
            disabled={disabled}
            className="w-full [&_[data-slot=slider-track]]:bg-white/10 [&_[data-slot=slider-track]]:h-2 [&_[data-slot=slider-range]]:bg-gradient-to-r [&_[data-slot=slider-range]]:from-[#A51C30] [&_[data-slot=slider-range]]:to-[#C93A4E] [&_[data-slot=slider-thumb]]:w-5 [&_[data-slot=slider-thumb]]:h-5 [&_[data-slot=slider-thumb]]:bg-white [&_[data-slot=slider-thumb]]:border-[#A51C30] [&_[data-slot=slider-thumb]]:shadow-lg [&_[data-slot=slider-thumb]]:shadow-[#A51C30]/20 [&_[data-slot=slider-thumb]]:hover:shadow-[#A51C30]/40"
          />

          <div role="listbox" className="flex gap-2 mt-4">
            {presetOptions.map((preset, index) => {
              const isHighlighted = index === highlightIndex;
              const isActive = range[0] === preset.min && range[1] === preset.max;
              return (
                <button
                  key={preset.label}
                  ref={(el) => {
                    optionRefs.current[index] = el;
                  }}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  onMouseEnter={() => setHighlightIndex(index)}
                  onClick={() => selectPreset(preset)}
                  className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-[#A51C30]/20 text-white border border-[#A51C30]/30"
                      : isHighlighted
                        ? "bg-white/[0.12] text-white border border-white/20"
                        : "bg-white/[0.04] text-white/85 hover:text-white hover:bg-white/[0.08] border border-transparent"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>
      </AnchoredDropdown>
    </div>
  );
}

/**
 * Classic filter search (university, area, budget).
 */
export default function HeroClassicSearch() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const { persist } = useStudentData();
  const { universities, areas, isLoading } = useHeroSearchOptions();

  const [university, setUniversity] = useState(null);
  const [area, setArea] = useState("");
  const [budget, setBudget] = useState([10000, 30000]);

  const runSearch = useCallback(() => {
    const lastSearch = mergeLastSearch({
      university: university?.shortLabel ?? university?.label ?? "",
      universityId: university?.id,
      area,
      budgetMin: budget[0],
      budgetMax: budget[1],
    });

    if (isAuthenticated && user?.id) {
      saveLastSearchForUser(user.id, lastSearch);
      persist((prev) => ({ ...prev, lastSearch }));
    }

    router.push(buildHeroSearchUrl({
      universityId: university?.id,
      university: university?.shortLabel,
      area,
      budget,
    }));
  }, [university, area, budget, isAuthenticated, user?.id, persist, router]);

  return (
    <div className="p-2.5 sm:p-3">
      <div className="flex w-full flex-col gap-2 lg:flex-row lg:items-stretch">
        <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row">
          <UniversityDropdown
            options={universities}
            selectedLabel={university?.label ?? ""}
            onSelect={setUniversity}
            disabled={isLoading}
          />
          <div className="hidden sm:block w-px bg-white/10 self-stretch shrink-0" />
          <AreaAutocomplete
            options={areas}
            value={area}
            onChange={setArea}
            disabled={isLoading}
            isLoading={isLoading}
          />
          <div className="hidden sm:block w-px bg-white/10 self-stretch shrink-0" />
          <BudgetSlider range={budget} onRangeChange={setBudget} disabled={isLoading} />
        </div>

        <div className="w-full shrink-0 sm:w-auto">
          <button
            type="button"
            onClick={runSearch}
            disabled={isLoading}
            className="btn-primary w-full sm:w-auto px-5 sm:px-6 py-2.5 min-h-[44px] sm:min-h-[44px] text-[13px] sm:text-sm disabled:opacity-60"
          >
            <span className="btn-shimmer" />
            <Search className="w-4 h-4 relative z-10" />
            <span className="relative z-10">Search</span>
          </button>
        </div>
      </div>
    </div>
  );
}
