"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import {
  MapPin,
  Heart,
  ShieldCheck,
  Star,
  BadgeCheck,
} from "lucide-react";
import { getFacilityIcon } from "@/lib/facilities";
import NetflixSlider from "@/components/ui/NetflixSlider";
import { useHomePropertyTeasers } from "@/hooks/queries/useHomePropertyTeasers";
import {
  FeaturedListingsSkeleton,
  LatestListingsSkeleton,
} from "@/components/home/skeletons/HomePropertySkeletons";

function FacilityBadge({ label }) {
  const Icon = getFacilityIcon(label);
  return <Icon className="w-3 h-3" />;
}

function propertyHref(property) {
  if (property.slug) return `/properties/${property.slug}`;
  return `/properties?${new URLSearchParams({ q: property.title }).toString()}`;
}

export default function PropertyListings() {
  const featuredRef = useRef(null);
  const latestRef = useRef(null);
  const featuredInView = useInView(featuredRef, { once: true, margin: "-100px" });
  const latestInView = useInView(latestRef, { once: true, margin: "-100px" });

  const { data: featured = [], isLoading: featuredLoading } = useHomePropertyTeasers({
    featured: true,
    limit: 20,
  });
  const { data: latest = [], isLoading: latestLoading } = useHomePropertyTeasers({
    featured: false,
    limit: 12,
  });

  return (
    <>
      <section
        id="properties"
        ref={featuredRef}
        className="py-20 bg-[#FAFAFA] overflow-hidden scroll-mt-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={featuredInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="text-center mb-6"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-[#15314A]">
              Featured <span className="gradient-text">Listings</span>
            </h2>
            <p className="mt-4 text-[#6B7280] max-w-xl mx-auto">
              Verified hostels near campus — rent, rooms, and photos.
            </p>
          </motion.div>
        </div>

        {featuredLoading ? (
          <FeaturedListingsSkeleton count={3} />
        ) : featured.length === 0 ? (
          <p className="text-center text-[#6B7280] py-12">No featured listings yet.</p>
        ) : (
          <NetflixSlider peek={80} gap={24} fadeColor="#FAFAFA">
            {featured.map((property, i) => (
              <motion.div
                key={property.id}
                initial={{ opacity: 0, y: 40 }}
                animate={featuredInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className="shrink-0 w-[340px] sm:w-[400px] group h-full self-stretch"
                style={{ perspective: "1000px" }}
              >
                <Link href={propertyHref(property)} className="block h-full cursor-pointer">
                  <motion.div
                    whileHover={{ rotateY: 2, rotateX: -1, scale: 1.02 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className="h-full"
                    style={{ transformStyle: "preserve-3d" }}
                  >
                    <div className="h-full min-h-[520px] rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-2xl transition-shadow duration-500 overflow-hidden flex flex-col">
                      <div className="relative h-64 shrink-0 overflow-hidden bg-[#E8EEF4]">
                        <img
                          src={property.image || "/properties/property1.png"}
                          alt={property.title}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                          onError={(e) => {
                            if (e.currentTarget.src.endsWith("/properties/property1.png")) return;
                            e.currentTarget.src = "/properties/property1.png";
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                        <div className="absolute top-4 left-4 badge-shimmer text-white text-xs font-bold px-4 py-1.5 rounded-full tracking-wider">
                          FEATURED
                        </div>
                        {property.verified && (
                          <div className="absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1 rounded-full glass text-xs font-medium text-white">
                            <BadgeCheck className="w-4 h-4" />
                            Verified
                          </div>
                        )}
                        <div className="absolute bottom-4 left-4 flex items-center gap-2">
                          <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg glass text-sm text-white">
                            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            {property.rating}
                            <span className="text-white/60 text-xs">({property.reviews})</span>
                          </div>
                        </div>
                      </div>

                      <div className="p-6 flex flex-col flex-1 min-h-0">
                        <h3 className="text-lg font-bold text-[#15314A] group-hover:text-[#A51C30] transition-colors line-clamp-2 min-h-[3.5rem] leading-snug">
                          {property.title}
                        </h3>
                        <div className="flex items-center gap-1.5 mt-2 text-[#6B7280] min-h-[1.25rem]">
                          <MapPin className="w-4 h-4 shrink-0" />
                          <span className="text-sm truncate">{property.location}</span>
                        </div>
                        <div className="mt-3 flex gap-2 flex-nowrap overflow-hidden min-h-[1.75rem]">
                          {property.facilities.slice(0, 3).map((f) => (
                            <span
                              key={f}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#15314A]/5 text-[#15314A] text-xs font-medium shrink-0 max-w-[9.5rem] truncate"
                              title={f}
                            >
                              <FacilityBadge label={f} />
                              <span className="truncate">{f}</span>
                            </span>
                          ))}
                        </div>
                        <div className="mt-auto pt-4 flex items-center justify-between border-t border-gray-100">
                          <div className="min-w-0">
                            <span className="text-2xl font-bold gradient-text">
                              PKR {property.rent.toLocaleString()}
                            </span>
                            <span className="text-sm text-[#6B7280]">/month</span>
                          </div>
                          <span className="btn-primary px-5 py-2.5 inline-flex shrink-0">
                            <span className="btn-shimmer" />
                            <span className="relative z-10">View Details</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </Link>
              </motion.div>
            ))}
          </NetflixSlider>
        )}
      </section>

      <section ref={latestRef} className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={latestInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-[#15314A]">
              Recently <span className="gradient-text">Added</span>
            </h2>
            <p className="mt-4 text-[#6B7280] max-w-xl mx-auto">
              Fresh listings near campus — check rent, rooms, and photos.
            </p>
          </motion.div>

          {latestLoading ? (
            <LatestListingsSkeleton count={6} />
          ) : latest.length === 0 ? (
            <p className="text-center text-[#6B7280] py-12">No listings yet.</p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {latest.map((property, i) => (
                <motion.div
                  key={property.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={latestInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="tilt-card group"
                  style={{ perspective: "1000px" }}
                >
                  <Link href={propertyHref(property)} className="block cursor-pointer">
                    <motion.div
                      whileHover={{ rotateY: 2, rotateX: -1, scale: 1.04 }}
                      transition={{ type: "spring", stiffness: 300, damping: 20 }}
                      style={{ transformStyle: "preserve-3d" }}
                    >
                      <div className="rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-xl transition-shadow duration-300 overflow-hidden">
                        <div className="relative h-44 overflow-hidden bg-[#E8EEF4]">
                          <img
                            src={property.image || "/properties/property1.png"}
                            alt={property.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                            onError={(e) => {
                              if (e.currentTarget.src.endsWith("/properties/property1.png")) return;
                              e.currentTarget.src = "/properties/property1.png";
                            }}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                          <span className="absolute top-3 right-3 w-9 h-9 rounded-full glass flex items-center justify-center pointer-events-none">
                            <Heart className="w-4 h-4 text-white" />
                          </span>
                        </div>

                        <div className="p-4">
                          <h3 className="font-semibold text-[#15314A] text-sm line-clamp-1">
                            {property.title}
                          </h3>
                          <div className="flex items-center gap-1.5 mt-1.5 text-[#6B7280]">
                            <MapPin className="w-3.5 h-3.5" />
                            <span className="text-xs">{property.location}</span>
                          </div>
                          <div className="mt-2.5 flex gap-1.5">
                            {property.facilities.slice(0, 3).map((f) => (
                              <span
                                key={f}
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#15314A]/5 text-[#15314A] text-[10px] font-medium"
                              >
                                <FacilityBadge label={f} />
                              </span>
                            ))}
                          </div>
                          <div className="mt-3 flex items-center justify-between">
                            <div>
                              <span className="text-lg font-bold gradient-text">
                                PKR {property.rent.toLocaleString()}
                              </span>
                              <span className="text-[10px] text-[#6B7280]">/mo</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
