"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import HeroAISearch from "@/components/home/HeroAISearch";
import { filtersToSearchParams } from "@/lib/properties/propertiesUrl";
import { DEFAULT_FILTERS } from "@/lib/properties/filterProperties";
import { BUDGET_MIN } from "@/lib/properties/searchConstants";

const easeOut = [0.23, 1, 0.32, 1];

const shortcuts = [
  { label: "Near campus", href: "/properties" },
  {
    label: "Under PKR 20K",
    href: `/properties?${filtersToSearchParams({ ...DEFAULT_FILTERS, budget: [BUDGET_MIN, 20000] })}`,
  },
  {
    label: "Girls hostel",
    href: `/properties?${filtersToSearchParams({ ...DEFAULT_FILTERS, gender: "girls", roomType: "hostel" })}`,
  },
  {
    label: "Boys hostel",
    href: `/properties?${filtersToSearchParams({ ...DEFAULT_FILTERS, gender: "boys", roomType: "hostel" })}`,
  },
];

export default function HeroSection() {
  const router = useRouter();
  const videoRef = useRef(null);
  const [showScrollCue, setShowScrollCue] = useState(true);

  useEffect(() => {
    const onScroll = () => setShowScrollCue(window.scrollY < 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;
    const applyPlayback = () => {
      video.playbackRate = 0.5;
      video.play().catch(() => {});
    };
    applyPlayback();
    video.addEventListener("loadeddata", applyPlayback);
    return () => video.removeEventListener("loadeddata", applyPlayback);
  }, []);

  return (
    <section className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#0A0C12]">
      <video
        ref={videoRef}
        className="absolute inset-0 z-0 h-full w-full object-cover object-center"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster="/hero-bg-poster.jpg"
        aria-hidden
      >
        <source src="/hero-bg.mp4" type="video/mp4" />
      </video>

      <div
        className="absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgba(6,8,14,0.55)_0%,rgba(6,8,14,0.42)_45%,rgba(6,8,14,0.72)_100%)]"
        aria-hidden
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[920px] flex-col items-center px-5 pb-16 pt-[calc(env(safe-area-inset-top,0px)+5.5rem)] text-center sm:px-8">
        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: easeOut }}
          className="max-w-[18ch] font-heading text-[clamp(1.85rem,5vw,3.25rem)] font-bold leading-[1.12] tracking-[-0.03em] text-white drop-shadow-[0_8px_32px_rgba(0,0,0,0.45)]"
        >
          Find a home that fits your student life.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08, ease: easeOut }}
          className="mt-4 max-w-[32rem] text-[15px] leading-relaxed text-white/70 sm:text-base"
        >
          Verified student housing matched to your campus, budget, and lifestyle.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.22, ease: easeOut }}
          id="hero-search"
          className="mt-8 w-full max-w-[640px] text-left"
        >
          <HeroAISearch />
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.32, ease: easeOut }}
          className="mt-5 flex flex-wrap items-center justify-center gap-x-1 gap-y-1"
        >
          {shortcuts.map((item, index) => (
            <span key={item.label} className="inline-flex items-center">
              {index > 0 ? (
                <span className="mx-2 text-white/25" aria-hidden>
                  ·
                </span>
              ) : null}
              <button
                type="button"
                onClick={() => router.push(item.href)}
                className="text-[13px] font-medium text-white/60 transition-colors duration-160 hover:text-white active:scale-[0.98]"
              >
                {item.label}
              </button>
            </span>
          ))}
        </motion.div>
      </div>

      {showScrollCue ? (
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.45, ease: easeOut }}
          onClick={() =>
            document.getElementById("universities")?.scrollIntoView({
              behavior: "smooth",
              block: "start",
            })
          }
          className="pointer-events-auto absolute bottom-[calc(env(safe-area-inset-bottom,0px)+1.25rem)] left-1/2 z-[40] flex -translate-x-1/2 flex-col items-center gap-1.5 text-white/50 transition-colors duration-160 hover:text-white"
          aria-label="Scroll to universities"
        >
          <span className="relative flex h-[34px] w-[22px] items-start justify-center rounded-full border-2 border-current pt-[6px]">
            <motion.span
              className="h-1.5 w-1.5 rounded-full bg-current"
              animate={{ y: [0, 10, 0], opacity: [1, 0.35, 1] }}
              transition={{ duration: 1.35, repeat: Infinity, ease: "easeInOut" }}
            />
          </span>
        </motion.button>
      ) : null}
    </section>
  );
}
