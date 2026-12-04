"use client";

import { useState, useMemo, useCallback, useRef, useEffect } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import { ShieldCheck, Loader2, Map, ChevronDown, ChevronUp } from "lucide-react";
import SiteLayout from "@/components/layout/SiteLayout";
import PageHero from "@/components/layout/PageHero";
import PropertiesFilterBar, {
  PropertiesSortSelect,
} from "@/components/properties/PropertiesFilterBar";
import PropertyListCard from "@/components/properties/PropertyListCard";
import MapPropertyPreview from "@/components/properties/MapPropertyPreview";
import PropertiesCTA from "@/components/properties/PropertiesCTA";
import AiSearchAlternatives from "@/components/properties/AiSearchAlternatives";
import {
  PropertiesMapLoadingSkeleton,
  PropertyListSkeleton,
} from "@/components/properties/PropertiesSkeletons";
import { usePropertiesSearch } from "@/hooks/queries/usePropertiesSearch";
import { useUniversityFilterOptions } from "@/hooks/queries/useUniversityFilterOptions";
import {
  parseFiltersFromSearchParams,
  filtersToSearchParams,
} from "@/lib/properties/propertiesUrl";
import { DEFAULT_FILTERS } from "@/lib/properties/filterProperties";

const PropertiesMap = dynamic(
  () => import("@/components/properties/PropertiesMap"),
  {
    ssr: false,
    loading: () => <PropertiesMapLoadingSkeleton />,
  }
);

/** Map column — shell always in DOM (matches Suspense skeleton); Leaflet loads client-side only. */
function PropertiesMapPanel({
  filtersPanelOpen,
  isLoading,
  mapListings,
  selectedId,
  hoveredId,
  onSelectProperty,
  previewDismissed,
  selectedProperty,
  onPreviewClose,
  onPreviewView,
}) {
  return (
    <div
      className={`properties-map-panel hidden lg:block ${
        filtersPanelOpen ? "properties-map-panel--inactive" : ""
      }`}
      aria-hidden={filtersPanelOpen}
    >
      <div className="properties-map-panel__inner">
        {isLoading && mapListings.length === 0 ? (
          <PropertiesMapLoadingSkeleton />
        ) : (
          <PropertiesMap
            properties={mapListings}
            selectedId={selectedId}
            hoveredId={hoveredId}
            onSelectProperty={onSelectProperty}
          />
        )}
        {!previewDismissed && !filtersPanelOpen && selectedProperty && (
          <MapPropertyPreview
            property={selectedProperty}
            onClose={onPreviewClose}
            onView={onPreviewView}
          />
        )}
      </div>
    </div>
  );
}

export default function PropertiesPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [filters, setFilters] = useState(() => ({
    ...DEFAULT_FILTERS,
    budget: [...DEFAULT_FILTERS.budget],
  }));
  const [selectedId, setSelectedId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [previewDismissed, setPreviewDismissed] = useState(false);
  const [filtersPanelOpen, setFiltersPanelOpen] = useState(false);
  const [mobileMapOpen, setMobileMapOpen] = useState(true);
  const cardRefs = useRef(/** @type {Record<number, HTMLElement | null>} */ ({}));
  const listScrollRef = useRef(/** @type {HTMLDivElement | null} */ (null));
  const loadMoreRef = useRef(/** @type {HTMLDivElement | null} */ (null));
  const urlSyncReady = useRef(false);
  const debounceRef = useRef(null);

  const { data: universityOptions = [] } = useUniversityFilterOptions();

  useEffect(() => {
    setFilters(parseFiltersFromSearchParams(searchParams));
    urlSyncReady.current = true;
  }, [searchParams]);

  const {
    listings,
    total,
    isLoading,
    isError,
    isFetching,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = usePropertiesSearch(filters);

  const syncUrl = useCallback(
    (nextFilters) => {
      const params = filtersToSearchParams(nextFilters);
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [router, pathname]
  );

  const handleFiltersChange = useCallback(
    (next) => {
      setFilters(next);
      if (!urlSyncReady.current) return;
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => syncUrl(next), 350);
    },
    [syncUrl]
  );

  const verifiedCount = useMemo(
    () => listings.filter((p) => p.verified).length,
    [listings]
  );

  const selectedProperty = useMemo(
    () => listings.find((p) => p.id === selectedId) ?? null,
    [listings, selectedId]
  );

  const mapListings = useMemo(
    () => listings.filter((p) => p.lat != null && p.lng != null),
    [listings]
  );

  useEffect(() => {
    if (listings.length && selectedId === null) {
      setSelectedId(listings[0].id);
    }
  }, [listings, selectedId]);

  useEffect(() => {
    if (!urlSyncReady.current) return;
    if (listings.length && !listings.some((p) => p.id === selectedId)) {
      setSelectedId(listings[0]?.id ?? null);
      setPreviewDismissed(false);
    }
    if (!listings.length) setSelectedId(null);
  }, [listings, selectedId]);

  useEffect(() => {
    setPreviewDismissed(false);
  }, [selectedId]);

  // Infinite scroll inside the listings panel
  useEffect(() => {
    const root = listScrollRef.current;
    const target = loadMoreRef.current;
    if (!root || !target || !hasNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { root, rootMargin: "120px", threshold: 0 },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage, listings.length]);

  const handleSelect = useCallback((id) => {
    setSelectedId(id);
    setPreviewDismissed(false);
    const el = cardRefs.current[id];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, []);

  const handleReset = useCallback(() => {
    const reset = {
      ...DEFAULT_FILTERS,
      budget: [...DEFAULT_FILTERS.budget],
    };
    setFilters(reset);
    syncUrl(reset);
  }, [syncUrl]);

  const resultLabel = isLoading && !listings.length ? "…" : String(listings.length);

  return (
    <SiteLayout>
      <PageHero
        compact
        badge="Listings"
        title="Browse verified"
        titleAccent="student housing"
        subtitle="Compare listings on the map, filter by university and budget, and find a stay near your campus."
      />

      <div className="properties-search-overlap" aria-label="Search and filters">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="properties-search-card">
            <PropertiesFilterBar
              filters={filters}
              onChange={handleFiltersChange}
              onReset={handleReset}
              onPanelOpenChange={setFiltersPanelOpen}
              universityOptions={universityOptions}
            />
          </div>
        </div>
      </div>

      <section
        className="properties-explorer-shell"
        aria-label="Property listings and map"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="properties-explorer-trust">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="text-sm sm:text-base leading-snug">
              Every landlord on CiaoNest is identity-verified.{" "}
              <strong className="font-semibold text-[#15314A]">
                {total > 0 ? `${total}+` : "Live"} listings
              </strong>{" "}
              across Pakistan.
            </span>
          </div>

          {mapListings.length > 0 && (
            <div className="lg:hidden mb-4">
              <button
                type="button"
                onClick={() => setMobileMapOpen((v) => !v)}
                className="w-full flex items-center justify-between gap-3 min-h-[52px] rounded-2xl border border-[#15314A]/12 bg-white px-4 py-3 shadow-sm text-left"
                aria-expanded={mobileMapOpen}
              >
                <span className="inline-flex items-center gap-2 text-sm font-bold text-[#15314A]">
                  <Map className="w-5 h-5 text-[#A51C30]" aria-hidden />
                  {mobileMapOpen ? "Hide map" : "Show map"}
                  <span className="font-normal text-[#6B7280]">
                    ({mapListings.length} with location)
                  </span>
                </span>
                {mobileMapOpen ? (
                  <ChevronUp className="w-5 h-5 text-[#6B7280]" aria-hidden />
                ) : (
                  <ChevronDown className="w-5 h-5 text-[#6B7280]" aria-hidden />
                )}
              </button>
              {mobileMapOpen && (
                <div className="mt-3 h-[min(52vh,420px)] rounded-2xl overflow-hidden border border-[#15314A]/10 shadow-md relative properties-map-panel properties-map-panel--mobile">
                  <div className="properties-map-panel__inner h-full">
                    <PropertiesMap
                      properties={mapListings}
                      selectedId={selectedId}
                      hoveredId={hoveredId}
                      onSelectProperty={handleSelect}
                    />
                    {!previewDismissed && selectedProperty && (
                      <MapPropertyPreview
                        property={selectedProperty}
                        onClose={() => setPreviewDismissed(true)}
                        onView={handleSelect}
                      />
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {isError && (
            <p className="mb-4 text-sm text-[#A51C30] font-medium">
              Could not load listings. Check that the API is running and try again.
            </p>
          )}

          <div className="properties-split">
            <aside className="properties-list-panel flex">
              <div className="properties-list-panel__head">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-[#15314A] font-heading">
                    {listings.length === 0 ? (
                      "0 results"
                    ) : total > listings.length ? (
                      <>
                        Showing {resultLabel}{" "}
                        <span className="font-normal text-[#6B7280]">of {total}</span>
                      </>
                    ) : (
                      <>
                        {resultLabel}{" "}
                        <span className="font-normal text-[#6B7280]">
                          {listings.length === 1 ? "result" : "results"}
                        </span>
                      </>
                    )}
                  </p>
                  {listings.length > 0 && (
                    <p className="properties-list-panel__head-meta text-[11px] text-[#9CA3AF] mt-0.5 truncate">
                      {verifiedCount} verified · sorted by{" "}
                      {filters.sort === "recommended"
                        ? "relevance"
                        : filters.sort.replace("-", " ")}
                      {isFetching && !isLoading ? " · updating…" : ""}
                    </p>
                  )}
                </div>
                <PropertiesSortSelect
                  filters={filters}
                  onChange={handleFiltersChange}
                  className="shrink-0"
                />
              </div>

              <div
                ref={listScrollRef}
                className="properties-list-panel__scroll custom-scrollbar"
              >
                {isLoading && listings.length === 0 ? (
                  <PropertyListSkeleton count={5} />
                ) : listings.length === 0 ? (
                  <AiSearchAlternatives filters={filters} onReset={handleReset} />
                ) : (
                  <div className="properties-list-panel__cards">
                    {listings.map((property) => (
                      <PropertyListCard
                        key={property.id}
                        property={property}
                        isActive={selectedId === property.id}
                        isHovered={hoveredId === property.id}
                        onSelect={handleSelect}
                        onHover={setHoveredId}
                        onLeave={() => setHoveredId(null)}
                        cardRef={(el) => {
                          cardRefs.current[property.id] = el;
                        }}
                      />
                    ))}
                    {(hasNextPage || isFetchingNextPage) && (
                      <div
                        ref={loadMoreRef}
                        className="py-4 flex justify-center text-[#6B7280]"
                        aria-hidden={!isFetchingNextPage}
                      >
                        {isFetchingNextPage ? (
                          <span className="inline-flex items-center gap-2 text-sm font-medium">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Loading more…
                          </span>
                        ) : (
                          <span className="h-4" />
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </aside>

            <PropertiesMapPanel
              filtersPanelOpen={filtersPanelOpen}
              isLoading={isLoading}
              mapListings={mapListings}
              selectedId={selectedId}
              hoveredId={hoveredId}
              onSelectProperty={handleSelect}
              previewDismissed={previewDismissed}
              selectedProperty={selectedProperty}
              onPreviewClose={() => setPreviewDismissed(true)}
              onPreviewView={handleSelect}
            />
          </div>
        </div>
      </section>

      <PropertiesCTA />
    </SiteLayout>
  );
}
