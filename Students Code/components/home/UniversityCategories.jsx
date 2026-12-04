"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { ChevronRight } from "lucide-react";
import NetflixSlider from "@/components/ui/NetflixSlider";
import { useHomeUniversities } from "@/hooks/queries/useReferenceHome";
import { UniversitySliderSkeleton } from "@/components/home/skeletons/ReferenceHomeSkeleton";

function UniMark({ uni, sizeClass }) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(uni.logo) && !failed;
  const initials = (uni.name || "?").slice(0, 2).toUpperCase();

  if (showImage) {
    return (
      <img
        src={uni.logo}
        alt={`${uni.fullName || uni.name} logo`}
        className={`${sizeClass} object-contain`}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <span
      className="text-lg font-semibold tracking-tight text-[#15314A]"
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

/**
 * @param {{ uni: object, index: number, isInView: boolean }} props
 */
function UniCard({ uni, index, isInView }) {
  const [isHovered, setIsHovered] = useState(false);
  const hasImage = Boolean(uni.image);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className="shrink-0 w-[260px] sm:w-[280px] group cursor-pointer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{ perspective: "1000px" }}
    >
      <Link href={uni.href} className="block h-full">
        <motion.div
          animate={{
            rotateY: isHovered ? 3 : 0,
            rotateX: isHovered ? -2 : 0,
            scale: isHovered ? 1.05 : 1,
            z: isHovered ? 50 : 0,
          }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="relative h-full"
          style={{ transformStyle: "preserve-3d" }}
        >
          {hasImage ? (
            <div className="relative overflow-hidden rounded-2xl aspect-[4/5] shadow-sm hover:shadow-2xl transition-shadow duration-500">
              <img
                src={uni.image}
                alt=""
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/10" />

              <div
                className="absolute bottom-0 left-0 right-0 h-[3px] transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left"
                style={{ backgroundColor: uni.accent }}
              />

              <div className="absolute inset-0 p-5 flex flex-col justify-end">
                <div className="w-14 h-14 rounded-xl bg-white/95 shadow-md border border-white/40 flex items-center justify-center mb-3 overflow-hidden">
                  <UniMark uni={uni} sizeClass="w-10 h-10" />
                </div>

                <h3 className="text-lg font-bold text-white leading-tight">
                  {uni.name}
                </h3>
                <p className="text-sm text-white/70 mt-1 line-clamp-1">{uni.fullName}</p>
                {uni.areas && (
                  <p className="text-xs text-white/65 mt-2 line-clamp-2 leading-relaxed">
                    Near {uni.areas}
                  </p>
                )}

                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: uni.accent }}
                    />
                    <span className="text-sm font-semibold text-white">
                      {uni.properties > 0
                        ? `${uni.properties} Listings`
                        : "Explore listings"}
                    </span>
                  </div>
                  <span className="text-xs text-white/70 group-hover:text-white transition-colors flex items-center gap-1">
                    View all
                    <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform duration-300" />
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="relative overflow-hidden rounded-2xl bg-white shadow-sm hover:shadow-2xl transition-shadow duration-500 h-full">
              <div className="absolute top-0 left-0 w-20 h-20 overflow-hidden">
                <div
                  className="absolute -top-10 -left-10 w-20 h-20 rotate-45"
                  style={{ backgroundColor: `${uni.accent}18` }}
                />
                <div
                  className="absolute -top-10 -left-10 w-14 h-14 rotate-45 origin-center"
                  style={{
                    backgroundColor: uni.accent,
                    transform: "rotate(45deg) translate(6px, 6px)",
                  }}
                />
              </div>

              <div className="absolute bottom-0 right-0 w-16 h-16 overflow-hidden">
                <div
                  className="absolute -bottom-8 -right-8 w-16 h-16 rotate-45"
                  style={{ backgroundColor: `${uni.accent}12` }}
                />
              </div>

              <div className="absolute top-0 right-0 w-24 h-24 overflow-hidden opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                <div
                  className="absolute top-0 right-0 w-[120px] h-[2px] origin-top-right rotate-45"
                  style={{ backgroundColor: `${uni.accent}40` }}
                />
              </div>

              <div className="relative p-6 pt-8">
                <div className="w-16 h-16 rounded-2xl bg-white shadow-md border border-gray-100/80 flex items-center justify-center mb-5 group-hover:shadow-lg group-hover:border-gray-200 transition-all duration-300 overflow-hidden">
                  <UniMark uni={uni} sizeClass="w-12 h-12" />
                </div>

                <h3 className="text-lg font-bold text-[#15314A] group-hover:text-[#A51C30] transition-colors duration-300">
                  {uni.name}
                </h3>
                <p className="text-sm text-[#6B7280] mt-1 line-clamp-1">{uni.fullName}</p>
                {uni.areas && (
                  <p className="text-xs text-[#A51C30]/80 mt-2 line-clamp-2 leading-relaxed">
                    Near {uni.areas}
                  </p>
                )}

                <div className="mt-5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: uni.accent }}
                    />
                    <span className="text-sm font-semibold" style={{ color: uni.accent }}>
                      {uni.properties > 0
                        ? `${uni.properties} Listings`
                        : "Explore listings"}
                    </span>
                  </div>
                  <span className="text-xs text-[#6B7280] group-hover:text-[#A51C30] transition-colors flex items-center gap-1">
                    View all
                    <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform duration-300" />
                  </span>
                </div>
              </div>

              <div
                className="absolute bottom-0 left-0 right-0 h-[3px] transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left"
                style={{ backgroundColor: uni.accent }}
              />
            </div>
          )}
        </motion.div>
      </Link>
    </motion.div>
  );
}

export default function UniversityCategories() {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });
  const { data: universities = [], isLoading, isError } = useHomeUniversities();

  return (
    <section
      id="universities"
      ref={sectionRef}
      className="py-20 bg-[#F9FAFB] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-[#15314A]">
            Housing Near Your <span className="gradient-text">University</span>
          </h2>
          <p className="mt-4 text-[#6B7280] max-w-xl mx-auto">
            Browse verified accommodations near top universities — matched to major areas across the city.
          </p>
        </motion.div>
      </div>

      {isLoading ? (
        <UniversitySliderSkeleton />
      ) : isError || universities.length === 0 ? (
        <p className="text-center text-sm text-[#6B7280] py-8 px-4">
          {isError
            ? "Universities could not be loaded. Check that the API is running."
            : "Universities will appear here once they are added in the admin reference module."}
        </p>
      ) : (
        <NetflixSlider peek={80} gap={20}>
          {universities.map((uni, i) => (
            <UniCard key={uni.id} uni={uni} index={i} isInView={isInView} />
          ))}
        </NetflixSlider>
      )}
    </section>
  );
}
