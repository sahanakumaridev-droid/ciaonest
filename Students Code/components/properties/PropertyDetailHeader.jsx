"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Heart,
  Flag,
  MapPin,
  GraduationCap,
  Star,
  BadgeCheck,
  BedDouble,
  Users,
} from "lucide-react";
import PageHero from "@/components/layout/PageHero";

/**
 * @param {{
 *   title: string,
 *   location: string,
 *   universityShort?: string,
 *   university?: string,
 *   distanceKm?: number|null,
 *   verified?: boolean,
 *   featured?: boolean,
 *   rating?: number,
 *   reviews?: number,
 *   propertyTypeLabel?: string,
 *   roomType?: string,
 *   genderLabel?: string,
 *   saved?: boolean,
 *   saving?: boolean,
 *   canReport?: boolean,
 *   onSave?: () => void,
 *   onReport?: () => void,
 * }} props
 */
export default function PropertyDetailHeader({
  title,
  location,
  universityShort,
  university,
  distanceKm,
  verified,
  featured,
  rating = 0,
  reviews = 0,
  propertyTypeLabel,
  roomType,
  genderLabel,
  saved,
  saving,
  canReport,
  onSave,
  onReport,
}) {
  const uniLabel = universityShort || university || null;

  const topBar = (
    <>
      <Link
        href="/properties"
        className="inline-flex items-center gap-2 text-sm font-semibold text-white/75 hover:text-white transition-colors shrink-0"
      >
        <ArrowLeft className="w-4 h-4" />
        <span className="hidden sm:inline">Back to listings</span>
        <span className="sm:hidden">Back</span>
      </Link>
      <div className="flex items-center gap-2 shrink-0">
        {onSave && (
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className={`property-detail-hero-action ${saved ? "property-detail-hero-action--active" : ""}`}
            aria-label={saved ? "Remove from saved" : "Save property"}
          >
            <Heart className={`w-4 h-4 ${saved ? "fill-current" : ""}`} />
          </button>
        )}
        {canReport && onReport && (
          <button
            type="button"
            onClick={onReport}
            className="property-detail-hero-action"
            aria-label="Report listing"
          >
            <Flag className="w-4 h-4" />
          </button>
        )}
      </div>
    </>
  );

  const footer = (
    <div className="property-detail-hero-badges">
      {featured && (
        <span className="property-detail-badge property-detail-badge--featured">
          Featured
        </span>
      )}
      {verified && (
        <span className="property-detail-badge property-detail-badge--verified-hero">
          <BadgeCheck className="w-3.5 h-3.5" />
          Verified landlord
        </span>
      )}
      <span className="property-detail-badge property-detail-badge--rating-hero">
        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
        {rating || "—"} ({reviews} reviews)
      </span>
      <span className="property-detail-badge property-detail-badge--neutral-hero capitalize">
        <BedDouble className="w-3.5 h-3.5" />
        {propertyTypeLabel || roomType}
      </span>
      {genderLabel && (
        <span className="property-detail-badge property-detail-badge--neutral-hero">
          <Users className="w-3.5 h-3.5" />
          {genderLabel}
        </span>
      )}
    </div>
  );

  return (
    <PageHero
      compact
      centered={false}
      wide
      badge={featured ? "Featured listing" : "Property"}
      title={title}
      subtitle={
        <span className="flex flex-col gap-2 sm:gap-2.5">
          <span className="inline-flex items-center gap-2">
            <MapPin className="w-4 h-4 shrink-0 text-[#C93A4E]" aria-hidden />
            {location}
          </span>
          {uniLabel ? (
            <span className="inline-flex items-center gap-2 text-white/55 text-sm sm:text-base">
              <GraduationCap className="w-4 h-4 shrink-0 text-[#C93A4E]" aria-hidden />
              Near {uniLabel}
              {distanceKm != null && (
                <span className="text-white/40"> · ~{distanceKm} km</span>
              )}
            </span>
          ) : null}
        </span>
      }
      topBar={topBar}
      footer={footer}
    />
  );
}
