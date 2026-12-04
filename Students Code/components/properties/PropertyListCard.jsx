"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  MapPin,
  Star,
  BadgeCheck,
  Heart,
  GraduationCap,
  BedDouble,
  ArrowRight,
} from "lucide-react";
import { getFacilityIcon } from "@/lib/facilities";
import { useAuth } from "@/context/AuthContext";
import { useStudentData } from "@/context/StudentDataContext";
import PropertyListActions from "@/components/properties/PropertyListActions";
import propertiesService from "@/lib/api/services/properties.service";
import { mapPropertyDetail } from "@/lib/mappers/property.mapper";
import queryKeys from "@/lib/queryKeys";

export default function PropertyListCard({
  property,
  isActive,
  isHovered,
  onSelect,
  onHover,
  onLeave,
  cardRef,
}) {
  const highlighted = isActive || isHovered;
  const [coverSrc, setCoverSrc] = useState(property.image || "/properties/property1.png");
  useEffect(() => {
    setCoverSrc(property.image || "/properties/property1.png");
  }, [property.id, property.image]);
  const { isAuthenticated, openAuth } = useAuth();
  const { isSaved, toggleSave, savePendingId } = useStudentData();
  const router = useRouter();
  const queryClient = useQueryClient();

  const prefetchDetail = useCallback(() => {
    if (!property.slug) return;
    queryClient.prefetchQuery({
      queryKey: queryKeys.properties.detail(`slug-${property.slug}`),
      queryFn: async () => {
        const raw = await propertiesService.getPropertyBySlug(property.slug);
        return mapPropertyDetail(raw);
      },
      staleTime: 60 * 1000,
    });
  }, [property.slug, queryClient]);
  const saved =
    isAuthenticated && (property.isSaved === true || isSaved(property.id));
  const saving = savePendingId === property.id;

  const handleSave = (e) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      openAuth("signin");
      return;
    }
    toggleSave(property.id, property.title);
  };

  const goToDetail = useCallback(
    (e) => {
      e.stopPropagation();
      if (property.slug) router.push(`/properties/${property.slug}`);
    },
    [property.slug, router],
  );

  return (
    <article
      ref={cardRef}
      role="button"
      tabIndex={0}
      onClick={() => onSelect(property.id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(property.id);
        }
      }}
      onMouseEnter={() => {
        prefetchDetail();
        onHover?.(property.id);
      }}
      onMouseLeave={onLeave}
      className={`
        property-list-card group relative flex flex-col lg:flex-row items-stretch overflow-hidden rounded-2xl bg-white cursor-pointer
        outline-none transition-shadow duration-300
        focus-visible:ring-2 focus-visible:ring-[#A51C30]/50 focus-visible:ring-offset-2
        ${highlighted ? "property-list-card--active" : ""}
      `}
    >
      {/* Active indicator — top bar on mobile, left bar on desktop */}
      <span
        className={`absolute inset-x-0 top-0 h-1 origin-left bg-[#A51C30] transition-transform duration-300 lg:hidden ${
          highlighted ? "scale-x-100" : "scale-x-0"
        }`}
        aria-hidden
      />
      <span
        className={`absolute inset-y-0 left-0 hidden w-1 origin-center bg-[#A51C30] transition-transform duration-300 lg:block ${
          highlighted ? "scale-y-100" : "scale-y-0"
        }`}
        aria-hidden
      />

      {/* Image */}
      <div className="property-list-card__media relative w-full shrink-0 overflow-hidden aspect-[16/10] lg:aspect-auto lg:w-[240px] lg:min-h-[180px] rounded-t-2xl lg:rounded-l-2xl lg:rounded-tr-none bg-[#E8EEF4]">
        <Image
          src={coverSrc}
          alt={property.title}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-110"
          sizes="(max-width: 1024px) 100vw, 240px"
          onError={() => setCoverSrc("/properties/property1.png")}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A1628]/75 via-[#0A1628]/10 to-transparent" />

        <div className="absolute top-2.5 right-2.5 flex flex-col items-end gap-1.5 z-10">
          {property.featured && (
            <span className="badge-shimmer text-[9px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full text-white shadow-md">
              Featured
            </span>
          )}
          {property.verified && (
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-600/95 text-white text-[9px] font-bold uppercase tracking-wide shadow-md">
              <BadgeCheck className="w-3 h-3" />
              Verified
            </span>
          )}
        </div>

        <div className="absolute bottom-2.5 left-2.5 right-2.5">
          <p className="text-white font-bold text-sm leading-none drop-shadow-sm">
            PKR {property.rent.toLocaleString()}
          </p>
          <p className="text-white/70 text-[10px] mt-0.5">per month</p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className={`absolute top-2.5 left-2.5 w-8 h-8 rounded-full flex items-center justify-center z-10 transition-all disabled:opacity-60 ${
            saved
              ? "bg-[#A51C30] text-white opacity-100"
              : "glass text-white opacity-100 lg:opacity-0 lg:group-hover:opacity-100"
          }`}
          aria-label={saved ? "Remove from saved" : "Save property"}
        >
          <Heart className={`w-3.5 h-3.5 ${saved ? "fill-current" : ""}`} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 p-4 sm:p-4 flex flex-col gap-2">
        <h3 className="font-bold text-[#15314A] text-base sm:text-[17px] leading-snug line-clamp-2 group-hover:text-[#A51C30] transition-colors">
          {property.title}
        </h3>

        <div className="flex items-center gap-1 text-[#6B7280]">
          <MapPin className="w-3 h-3 shrink-0 text-[#A51C30]" />
          <span className="text-xs truncate">{property.location}</span>
        </div>

        {property.universityShort ? (
          <div className="inline-flex items-center gap-1 text-[11px] text-[#15314A]/80">
            <GraduationCap className="w-3 h-3 text-[#A51C30]" />
            <span className="truncate">Near {property.universityShort}</span>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50 text-amber-900 text-[11px] font-semibold">
            <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
            {property.rating}
            <span className="font-normal text-amber-800/70">({property.reviews})</span>
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#15314A]/5 text-[#15314A] text-[11px] font-medium capitalize">
            <BedDouble className="w-3 h-3" />
            {property.roomType}
          </span>
        </div>

        <div className="mt-auto pt-2 space-y-2">
          <div className="flex gap-1 flex-wrap min-w-0">
            {property.facilities.slice(0, 3).map((f) => {
              const Icon = getFacilityIcon(f);
              return (
                <span
                  key={f}
                  className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-[#FAFBFC] border border-[#15314A]/8 text-[#15314A] text-[10px] font-medium"
                >
                  <Icon className="w-2.5 h-2.5" />
                  {f}
                </span>
              );
            })}
            {property.facilities.length > 3 && (
              <span className="text-[10px] text-[#9CA3AF] self-center">
                +{property.facilities.length - 3}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <PropertyListActions property={property} className="flex-1 min-w-0" />
            <button
              type="button"
              onClick={goToDetail}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#A51C30] hover:underline shrink-0"
            >
              View
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
