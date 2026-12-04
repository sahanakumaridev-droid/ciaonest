"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { MapPin, ArrowRight, GraduationCap } from "lucide-react";
import NetflixSlider from "@/components/ui/NetflixSlider";
import { useHomeAreas } from "@/hooks/queries/useReferenceHome";
import {
  AreaGridSkeleton,
  AreaSliderSkeleton,
} from "@/components/home/skeletons/ReferenceHomeSkeleton";

/**
 * @param {{ area: object, index: number, isInView: boolean, className?: string }} props
 */
function AreaCard({ area, index, isInView, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.45, delay: index * 0.05 }}
      className={className}
    >
      <Link
        href={area.href}
        className="group relative overflow-hidden rounded-xl aspect-[4/5] cursor-pointer block border border-white/[0.08] hover:border-[#A51C30]/40 transition-colors duration-300"
      >
        <img
          src={area.image}
          alt={`${area.name}, ${area.cityName}`}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />

        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#A51C30] to-[#C93A4E] scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />

        <div className="absolute inset-0 p-3 sm:p-3.5 flex flex-col justify-end">
          <div className="flex items-center gap-1.5 mb-1">
            <MapPin className="w-3 h-3 text-[#C93A4E] shrink-0" />
            <span className="text-white/55 text-[10px] font-medium uppercase tracking-wider">
              {area.cityName}
            </span>
          </div>
          <h3 className="text-sm sm:text-base font-bold text-white leading-tight">
            {area.name}
          </h3>
          <div className="mt-1.5 flex items-start gap-1 text-[10px] sm:text-[11px] text-white/65 leading-snug">
            <GraduationCap className="w-3 h-3 shrink-0 mt-0.5 text-[#C93A4E]/90" />
            <span className="line-clamp-2">{area.universities}</span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-1">
            <span className="text-[11px] sm:text-xs text-white/70">
              Browse listings
            </span>
            <div className="w-6 h-6 rounded-full glass flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 shrink-0">
              <ArrowRight className="w-3 h-3 text-white" />
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function SearchByCities() {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });
  const { data, isLoading, isError } = useHomeAreas();

  const cityName = data?.city?.name ?? "your city";
  const areas = data?.areas ?? [];
  const visibleAreas = areas.slice(0, 10);

  return (
    <section
      id="cities"
      ref={sectionRef}
      className="py-16 sm:py-20 bg-[#15314A] relative overflow-hidden"
    >
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-10 right-20 w-72 h-72 bg-[#A51C30]/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-10 left-10 w-96 h-96 bg-[#1E4A6E]/20 rounded-full blur-3xl animate-float-slow" />
        <div
          className="absolute top-1/2 right-1/3 w-56 h-56 bg-[#C93A4E]/8 rounded-full blur-3xl animate-float"
          style={{ animationDelay: "4s" }}
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-10 sm:mb-12"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            Major Areas in{" "}
            <span className="gradient-text">{cityName}</span>
          </h2>
          <p className="mt-4 text-white/60 max-w-2xl mx-auto text-sm sm:text-base">
            Explore student housing across popular neighbourhoods — each area linked to nearby campuses.
          </p>
        </motion.div>

        {isLoading ? (
          <>
            <div className="md:hidden">
              <AreaSliderSkeleton />
            </div>
            <div className="hidden md:block">
              <AreaGridSkeleton count={10} />
            </div>
          </>
        ) : isError ? (
          <p className="text-center text-sm text-white/70 py-8">
            Areas could not be loaded. Check that the API is running.
          </p>
        ) : areas.length === 0 ? (
          <p className="text-center text-sm text-white/70 py-8">
            Featured areas will appear here once areas are marked as featured in the admin panel.
          </p>
        ) : (
          <div className="hidden md:grid grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
            {visibleAreas.map((area, i) => (
              <AreaCard
                key={area.id}
                area={area}
                index={i}
                isInView={isInView}
              />
            ))}
          </div>
        )}
      </div>

      {!isLoading && !isError && visibleAreas.length > 0 && (
        <div className="md:hidden relative z-10">
          <NetflixSlider peek={64} gap={14} dark fadeColor="#15314A">
            {visibleAreas.map((area, i) => (
              <AreaCard
                key={area.id}
                area={area}
                index={i}
                isInView={isInView}
                className="shrink-0 w-[180px]"
              />
            ))}
          </NetflixSlider>
        </div>
      )}
    </section>
  );
}
