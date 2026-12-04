"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function NetflixSlider({
  children,
  peek = 60,
  gap = 20,
  dark = false,
  className = "",
  fadeColor,
}) {
  const trackRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 5);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 5);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    checkScroll();
    el.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll);
    return () => {
      el.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, [checkScroll, children]);

  const scroll = (direction) => {
    const el = trackRef.current;
    if (!el) return;
    const cardWidth = el.firstChild?.offsetWidth || 300;
    const scrollAmount = cardWidth + gap;
    el.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  const btnBase = `w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-300 cursor-pointer`;
  const btnDark = `bg-white/[0.06] border border-white/[0.1] text-white/50 hover:bg-white/[0.12] hover:text-white hover:border-white/[0.2]`;
  const btnLight = `bg-white border border-[#A51C30]/20 text-[#A51C30]/60 hover:bg-[#A51C30]/5 hover:text-[#A51C30] hover:border-[#A51C30]/40`;

  const leftFade = fadeColor
    ? `linear-gradient(to right, ${fadeColor}, transparent)`
    : dark
      ? "linear-gradient(to right, #15314A, transparent)"
      : "linear-gradient(to right, #F9FAFB, transparent)";

  const rightFade = fadeColor
    ? `linear-gradient(to left, ${fadeColor}, transparent)`
    : dark
      ? "linear-gradient(to left, #15314A, transparent)"
      : "linear-gradient(to left, #F9FAFB, transparent)";

  return (
    <div className={`relative ${className}`}>
      {/* Top-right navigation arrows only */}
      <div
        className="flex items-center justify-end gap-2 mb-4"
        style={{
          paddingRight: "max(1rem, calc((100vw - 1280px) / 2 + 1rem))",
        }}
      >
        <button
          onClick={() => scroll("left")}
          disabled={!canScrollLeft}
          className={`${btnBase} ${dark ? btnDark : btnLight} ${
            !canScrollLeft ? "opacity-30 cursor-not-allowed" : ""
          }`}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          onClick={() => scroll("right")}
          disabled={!canScrollRight}
          className={`${btnBase} ${dark ? btnDark : btnLight} ${
            !canScrollRight ? "opacity-30 cursor-not-allowed" : ""
          }`}
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Left fade */}
      <AnimatePresence>
        {canScrollLeft && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute left-0 bottom-0 top-0 z-10 pointer-events-none w-20"
            style={{ background: leftFade }}
          />
        )}
      </AnimatePresence>

      {/* Right fade */}
      <AnimatePresence>
        {canScrollRight && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 bottom-0 top-0 z-10 pointer-events-none w-20"
            style={{ background: rightFade }}
          />
        )}
      </AnimatePresence>

      {/* Scrollable Track */}
      <div className="relative">
        <div
          ref={trackRef}
          className="flex items-stretch overflow-x-auto cursor-grab select-none py-4"
          style={{
            gap: `${gap}px`,
            scrollbarWidth: "none",
            msOverflowStyle: "none",
            paddingLeft: "max(1rem, calc((100vw - 1280px) / 2 + 1rem))",
            paddingRight: `${peek}px`,
            WebkitOverflowScrolling: "touch",
          }}
        >
          {children}
        </div>

        {canScrollLeft ? (
          <button
            type="button"
            onClick={() => scroll("left")}
            className={`absolute left-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full shadow-lg transition-transform duration-160 hover:scale-[1.04] active:scale-95 sm:flex ${
              dark
                ? "border border-white/15 bg-[#0A1628]/90 text-white"
                : "border border-[#15314A]/10 bg-white/95 text-[#A51C30]"
            }`}
            aria-label="Scroll previous"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        ) : null}

        {canScrollRight ? (
          <button
            type="button"
            onClick={() => scroll("right")}
            className={`absolute right-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full shadow-lg transition-transform duration-160 hover:scale-[1.04] active:scale-95 sm:flex ${
              dark
                ? "border border-white/15 bg-[#0A1628]/90 text-white"
                : "border border-[#15314A]/10 bg-white/95 text-[#A51C30]"
            }`}
            aria-label="Scroll next"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        ) : null}
      </div>

      {/* Hide scrollbar */}
      <style jsx>{`
        div::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}
