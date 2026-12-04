"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Star, BadgeCheck, X, ArrowRight } from "lucide-react";

const PLACEHOLDER = "/properties/property1.png";

export default function MapPropertyPreview({ property, onClose, onView }) {
  const router = useRouter();
  const [imgSrc, setImgSrc] = useState(property?.image || PLACEHOLDER);

  useEffect(() => {
    setImgSrc(property?.image || PLACEHOLDER);
  }, [property?.id, property?.image]);

  const openDetail = () => {
    if (property?.slug) {
      router.push(`/properties/${property.slug}`);
      return;
    }
    onView?.(property?.id);
  };

  if (!property) return null;

  const image = imgSrc || PLACEHOLDER;

  return (
    <AnimatePresence>
      <motion.div
        key={property.id}
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 14, scale: 0.97 }}
        transition={{ type: "spring", damping: 28, stiffness: 320 }}
        className="absolute z-[25] pointer-events-auto inset-x-3 bottom-3 sm:inset-x-auto sm:right-4 sm:bottom-4 sm:left-auto sm:w-[min(100%,380px)]"
      >
        <article className="rounded-2xl bg-white shadow-[0_24px_64px_rgba(21,49,74,0.22)] border-2 border-[#15314A]/10 overflow-hidden ring-1 ring-black/5">
          <div className="relative h-40 sm:h-44 bg-[#E8EEF4]">
            <Image
              src={image}
              alt={property.title}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, 380px"
              onError={() => setImgSrc(PLACEHOLDER)}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A1628]/90 via-[#0A1628]/25 to-transparent" />
            <button
              type="button"
              onClick={onClose}
              className="absolute top-3 right-3 w-10 h-10 rounded-full bg-[#0A1628]/55 backdrop-blur-md flex items-center justify-center text-white hover:bg-[#0A1628]/75 transition-colors"
              aria-label="Close preview"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="absolute bottom-0 left-0 right-0 p-4 pt-8 bg-gradient-to-t from-[#0A1628]/95 to-transparent">
              <h3 className="text-white font-bold text-lg sm:text-xl leading-snug line-clamp-2 drop-shadow-md">
                {property.title}
              </h3>
              <p className="text-white/90 text-sm mt-1 flex items-center gap-1.5 font-medium">
                <MapPin className="w-4 h-4 shrink-0" aria-hidden />
                <span className="line-clamp-1">{property.location}</span>
              </p>
            </div>
          </div>

          <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="min-w-0 flex-1">
              <p className="text-2xl font-bold text-[#A51C30] leading-none">
                PKR {property.rent.toLocaleString()}
                <span className="text-sm font-semibold text-[#6B7280] ml-1">/mo</span>
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-900 text-xs font-semibold">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" aria-hidden />
                  {property.rating}
                  <span className="font-normal text-amber-800/80">({property.reviews})</span>
                </span>
                {property.verified && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-semibold">
                    <BadgeCheck className="w-3.5 h-3.5" aria-hidden />
                    Verified landlord
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={openDetail}
              className="btn-primary w-full sm:w-auto min-h-[48px] px-6 py-3 text-sm font-semibold shrink-0"
            >
              <span className="btn-shimmer" />
              <span className="relative z-10 inline-flex items-center justify-center gap-2">
                View listing
                <ArrowRight className="w-4 h-4" aria-hidden />
              </span>
            </button>
          </div>
        </article>
      </motion.div>
    </AnimatePresence>
  );
}