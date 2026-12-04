"use client";

import Image from "next/image";
import Link from "next/link";
import { MapPin, Star, BadgeCheck, Heart, GitCompare } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useStudentData } from "@/context/StudentDataContext";

export default function SavedPropertyCard({ property, showCompare = false }) {
  const { isAuthenticated } = useAuth();
  const { isSaved, toggleSave, toggleCompare, data, savePendingId } =
    useStudentData();
  const saved =
    isAuthenticated && (property.isSaved === true || isSaved(property.id));
  const saving = savePendingId === property.id;
  const inCompare = data?.comparePropertyIds?.includes(property.id);

  return (
    <article className="dashboard-saved-card group">
      <div className="relative h-36 sm:h-40">
        <Image
          src={property.image}
          alt={property.title}
          fill
          className="object-cover"
          sizes="(max-width: 640px) 100vw, 280px"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A1628]/80 via-transparent to-transparent" />
        {property.verified && (
          <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-600/95 text-white text-[9px] font-bold">
            <BadgeCheck className="w-3 h-3" />
            Verified
          </span>
        )}
        <button
          type="button"
          disabled={saving}
          onClick={() => toggleSave(property.id, property.title)}
          className={`absolute top-2.5 left-2.5 w-8 h-8 rounded-full flex items-center justify-center transition-colors disabled:opacity-60 ${
            saved ? "bg-[#A51C30] text-white" : "bg-black/40 text-white hover:bg-black/55"
          }`}
          aria-label={saved ? "Remove from saved" : "Save property"}
        >
          <Heart className={`w-3.5 h-3.5 ${saved ? "fill-current" : ""}`} />
        </button>
        <div className="absolute bottom-2.5 left-2.5 right-2.5">
          <p className="text-white font-bold text-sm">PKR {property.rent.toLocaleString()}/mo</p>
        </div>
      </div>
      <div className="p-3.5">
        <h3 className="font-semibold text-[#15314A] text-sm leading-snug line-clamp-2">
          {property.title}
        </h3>
        <p className="mt-1 flex items-center gap-1 text-xs text-[#6B7280] truncate">
          <MapPin className="w-3 h-3 text-[#A51C30] shrink-0" />
          {property.location}
        </p>
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-900 bg-amber-50 px-2 py-0.5 rounded-lg">
            <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
            {property.rating}
          </span>
          <div className="flex items-center gap-1.5">
            {showCompare && saved && (
              <button
                type="button"
                onClick={() => toggleCompare(property.id)}
                className={`p-1.5 rounded-lg border text-xs ${
                  inCompare
                    ? "border-[#A51C30] bg-[#A51C30]/10 text-[#A51C30]"
                    : "border-[#15314A]/12 text-[#6B7280] hover:border-[#A51C30]/30"
                }`}
                title="Add to compare"
              >
                <GitCompare className="w-3.5 h-3.5" />
              </button>
            )}
            <Link
              href={
                property.slug
                  ? `/properties/${property.slug}`
                  : `/properties?highlight=${property.id}`
              }
              className="text-xs font-semibold text-[#A51C30] hover:underline"
            >
              View
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
