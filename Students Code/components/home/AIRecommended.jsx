"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import {
  Wifi,
  UtensilsCrossed,
  ShieldCheck,
  MapPin,
  Heart,
  Sparkles,
  Zap,
  ArrowRight,
  Bed,
  Bath,
  LogIn,
  UserCircle,
  Lock,
} from "lucide-react";
import NetflixSlider from "@/components/ui/NetflixSlider";
import { useAuth } from "@/context/AuthContext";
import { useStudentProfile } from "@/hooks/queries/useStudentProfile";
import { useRecommendedProperties } from "@/hooks/queries/useRecommendedProperties";
import { isStudentProfileComplete } from "@/lib/profile/isProfileComplete";
import { estimateMatchScore } from "@/lib/profile/estimateMatchScore";
import { buildAuthPageUrl } from "@/lib/auth/redirect";
import { AIRecommendationsSkeleton } from "@/components/home/skeletons/HomePropertySkeletons";

const facilityConfig = {
  WiFi: { icon: <Wifi className="w-3 h-3" />, color: "#3B82F6" },
  Mess: { icon: <UtensilsCrossed className="w-3 h-3" />, color: "#F59E0B" },
  Security: { icon: <ShieldCheck className="w-3 h-3" />, color: "#10B981" },
  AC: { icon: <Zap className="w-3 h-3" />, color: "#8B5CF6" },
  Parking: { icon: <span className="text-[9px] font-bold">P</span>, color: "#6366F1" },
  Laundry: { icon: <span className="text-[9px] font-bold">L</span>, color: "#EC4899" },
  Generator: { icon: <Zap className="w-3 h-3" />, color: "#F97316" },
};

function propertyHref(property) {
  if (property.slug) return `/properties/${property.slug}`;
  return `/properties?${new URLSearchParams({ q: property.title }).toString()}`;
}

function AIMatchRing({ score, isHovered }) {
  const r = 20;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (score / 100) * circumference;
  const isHigh = score >= 90;

  return (
    <div className="relative w-[52px] h-[52px] flex items-center justify-center">
      <svg className="absolute w-[52px] h-[52px] -rotate-90" viewBox="0 0 48 48">
        <circle cx="24" cy="24" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3.5" />
        <circle
          cx="24"
          cy="24"
          r={r}
          fill="none"
          stroke={isHigh ? "#A51C30" : "#15314A"}
          strokeWidth="3.5"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000"
        />
        {isHovered && isHigh && (
          <circle
            cx="24"
            cy="24"
            r={r}
            fill="none"
            stroke="#A51C30"
            strokeWidth="6"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            opacity="0.25"
            className="transition-all duration-500"
            style={{ filter: "blur(4px)" }}
          />
        )}
      </svg>
      <div className="relative z-10 text-center">
        <span className="text-[13px] font-extrabold text-white leading-none">{score}</span>
        <span className="text-[8px] text-white/50 block leading-none">%</span>
      </div>
    </div>
  );
}

function PropertyCard({ property, index, isInView }) {
  const [isHovered, setIsHovered] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const isHigh = property.match >= 90;
  const facilities = property.facilities?.slice(0, 3) ?? [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className="shrink-0 w-[310px] sm:w-[330px] group cursor-pointer"
      style={{ perspective: "1200px" }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link href={propertyHref(property)} className="block">
        <motion.div
          animate={{
            rotateY: isHovered ? 2 : 0,
            rotateX: isHovered ? -1 : 0,
            scale: isHovered ? 1.03 : 1,
            z: isHovered ? 40 : 0,
          }}
          transition={{ type: "spring", stiffness: 250, damping: 22 }}
          style={{ transformStyle: "preserve-3d" }}
        >
          <div className="relative rounded-2xl overflow-hidden bg-[#0F1923] shadow-lg hover:shadow-2xl transition-shadow duration-500">
            <div className="relative h-[210px] overflow-hidden">
              <img
                src={property.image}
                alt={property.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-115"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F1923] via-[#0F1923]/60 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0F1923]/30 to-transparent" />

              <div className="absolute top-3 left-3 right-3 flex items-start justify-between">
                <div
                  className={`rounded-full p-[3px] ${isHigh ? "bg-gradient-to-br from-[#A51C30] to-[#C93A4E]" : "bg-white/10"} transition-all duration-300 ${isHigh && isHovered ? "shadow-[0_0_20px_rgba(165,28,48,0.5)]" : ""}`}
                >
                  <div className="rounded-full bg-[#0F1923]/90 backdrop-blur-sm">
                    <AIMatchRing score={property.match} isHovered={isHovered} />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setIsLiked(!isLiked);
                  }}
                  className="w-9 h-9 rounded-full bg-black/30 backdrop-blur-md border border-white/10 flex items-center justify-center hover:bg-[#A51C30]/40 hover:border-[#A51C30]/40 transition-all duration-300"
                >
                  <Heart
                    className={`w-4 h-4 transition-all duration-300 ${
                      isLiked ? "text-[#A51C30] fill-[#A51C30] scale-110" : "text-white/70"
                    }`}
                  />
                </button>
              </div>

              <div className="absolute bottom-3 left-3">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 backdrop-blur-md border border-white/10 text-[11px] font-semibold text-white/90">
                  <Sparkles className="w-3 h-3 text-[#A51C30]" />
                  {property.type}
                </span>
              </div>
            </div>

            <div className="relative px-5 pt-2 pb-5">
              <h3 className="font-bold text-white text-[15px] leading-snug line-clamp-1 group-hover:text-[#C93A4E] transition-colors duration-300">
                {property.title}
              </h3>
              <div className="flex items-center gap-1.5 mt-1.5 text-white/40">
                <MapPin className="w-3 h-3" />
                <span className="text-[12px]">{property.location}</span>
              </div>

              <div className="mt-3 flex items-center gap-4 text-white/50 text-[12px]">
                <span className="flex items-center gap-1">
                  <Bed className="w-3.5 h-3.5" />
                  {property.beds} Bed{property.beds > 1 ? "s" : ""}
                </span>
                <span className="flex items-center gap-1">
                  <Bath className="w-3.5 h-3.5" />
                  {property.baths} Bath{property.baths > 1 ? "s" : ""}
                </span>
              </div>

              {facilities.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {facilities.map((f) => {
                    const config = facilityConfig[f] ?? {
                      icon: <span className="text-[9px] font-bold">{f[0]}</span>,
                      color: "#94A3B8",
                    };
                    return (
                      <span
                        key={f}
                        className="inline-flex items-center gap-1 px-2 py-[3px] rounded-md text-[10px] font-semibold"
                        style={{
                          backgroundColor: `${config.color}15`,
                          color: config.color,
                          border: `1px solid ${config.color}20`,
                        }}
                      >
                        {config.icon}
                        {f}
                      </span>
                    );
                  })}
                </div>
              )}

              <div className="mt-4 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />

              <div className="mt-3 flex items-end justify-between">
                <div>
                  <span className="text-[22px] font-extrabold gradient-text leading-none">
                    PKR {property.rent.toLocaleString()}
                  </span>
                  <span className="text-[11px] text-white/30 ml-1">/mo</span>
                </div>
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-semibold text-white bg-[#A51C30]/20 border border-[#A51C30]/30 group-hover:bg-[#A51C30] group-hover:border-[#A51C30] transition-all duration-300">
                  View
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform duration-200" />
                </span>
              </div>
            </div>

            <div
              className={`absolute bottom-0 left-0 right-0 h-[3px] transition-all duration-500 ${
                isHigh
                  ? "bg-gradient-to-r from-[#A51C30] via-[#C93A4E] to-[#A51C30]"
                  : "bg-gradient-to-r from-[#15314A] via-[#1E4A6E] to-[#15314A]"
              } transform scale-x-0 group-hover:scale-x-100 origin-left`}
            />

            {isHigh && (
              <div
                className={`absolute -top-8 -left-8 w-24 h-24 rounded-full bg-[#A51C30] blur-[60px] transition-opacity duration-500 ${
                  isHovered ? "opacity-30" : "opacity-0"
                }`}
              />
            )}
          </div>
        </motion.div>
      </Link>
    </motion.div>
  );
}

function RecommendationsGate({ variant }) {
  const isGuest = variant === "guest";

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-white/10 bg-[#0F1923]/80 backdrop-blur-sm p-8 sm:p-10 text-center">
        <div className="w-14 h-14 rounded-2xl bg-[#A51C30]/15 border border-[#A51C30]/25 flex items-center justify-center mx-auto mb-5">
          {isGuest ? (
            <Lock className="w-7 h-7 text-[#C93A4E]" />
          ) : (
            <UserCircle className="w-7 h-7 text-[#C93A4E]" />
          )}
        </div>
        <h3 className="text-xl font-bold text-white">
          {isGuest ? "Sign in to unlock AI picks" : "Complete your profile"}
        </h3>
        <p className="mt-3 text-sm text-white/50 leading-relaxed max-w-md mx-auto">
          {isGuest
            ? "Log in and complete your profile so we can recommend verified listings near your university and within your budget."
            : "Add your university and contact details so we can personalize recommendations based on your campus, budget, and preferences."}
        </p>
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          {isGuest ? (
            <>
              <Link
                href={buildAuthPageUrl("login", "/")}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#A51C30] to-[#C93A4E] hover:brightness-105 transition-all min-h-[44px]"
              >
                <LogIn className="w-4 h-4" />
                Sign in
              </Link>
              <Link
                href={buildAuthPageUrl("signup", "/")}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white/80 border border-white/15 hover:bg-white/5 transition-all min-h-[44px]"
              >
                Create account
              </Link>
            </>
          ) : (
            <Link
              href="/dashboard/profile"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#A51C30] to-[#C93A4E] hover:brightness-105 transition-all min-h-[44px]"
            >
              <UserCircle className="w-4 h-4" />
              Complete profile
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AIRecommended() {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });
  const { isAuthenticated, isHydrated, user } = useAuth();
  const { data: profile, isLoading: profileLoading } = useStudentProfile({
    enabled: isAuthenticated && isHydrated,
  });

  const profileSubject = profile ?? user;
  const profileComplete = isStudentProfileComplete(profileSubject);
  const showGuestGate = isHydrated && !isAuthenticated;
  const showProfileGate =
    isAuthenticated && isHydrated && !profileLoading && !profileComplete;

  const { data: recommendations = [], isLoading: recsLoading } = useRecommendedProperties({
    enabled: isAuthenticated && profileComplete && isHydrated,
    limit: 6,
  });

  const isLoading =
    !isHydrated ||
    (isAuthenticated && profileLoading) ||
    (isAuthenticated && profileComplete && recsLoading);

  const displayProperties = recommendations.map((p) => ({
    ...p,
    match: estimateMatchScore(p, profileSubject),
    type: p.propertyTypeLabel ?? "Listing",
    beds: Math.max(1, p.rooms || 1),
    baths: 1,
  }));

  return (
    <section ref={sectionRef} className="py-20 bg-[#0A1628] relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(165,28,48,0.3) 1px, transparent 1px),
            linear-gradient(90deg, rgba(165,28,48,0.3) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px",
        }}
      />

      <div className="absolute top-20 -left-20 w-72 h-72 bg-[#A51C30]/5 rounded-full blur-[100px] animate-float" />
      <div className="absolute bottom-20 right-0 w-96 h-96 bg-[#15314A]/20 rounded-full blur-[120px] animate-float-slow" />

      <div className="relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="text-center mb-6"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#A51C30]/15 border border-[#A51C30]/20 text-[#C93A4E] text-sm font-medium mb-4">
              <Sparkles className="w-4 h-4" />
              AI-Powered
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-white">
              Recommended <span className="gradient-text">For You</span>
            </h2>
            <p className="mt-4 text-white/40 max-w-xl mx-auto">
              {profileComplete
                ? "Personalized picks based on your university, budget, and campus location."
                : "Sign in and complete your profile to see listings matched to you."}
            </p>
          </motion.div>
        </div>

        {isLoading ? (
          <AIRecommendationsSkeleton count={4} />
        ) : showGuestGate ? (
          <RecommendationsGate variant="guest" />
        ) : showProfileGate ? (
          <RecommendationsGate variant="incomplete" />
        ) : displayProperties.length === 0 ? (
          <div className="max-w-xl mx-auto px-4 text-center py-8">
            <p className="text-white/50 text-sm">
              No matching listings yet. Try adjusting your budget or browse all listings.
            </p>
            <Link
              href="/properties"
              className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#A51C30]/20 border border-[#A51C30]/30 hover:bg-[#A51C30]/40 transition-all"
            >
              Browse listings
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <NetflixSlider peek={80} gap={24} dark fadeColor="#0A1628">
            {displayProperties.map((property, i) => (
              <PropertyCard
                key={property.id}
                property={property}
                index={i}
                isInView={isInView}
              />
            ))}
          </NetflixSlider>
        )}
      </div>
    </section>
  );
}
