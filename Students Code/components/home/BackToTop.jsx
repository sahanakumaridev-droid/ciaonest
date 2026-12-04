"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUp } from "lucide-react";

export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  const handleScroll = useCallback(() => {
    setVisible(window.scrollY > 400);
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          initial={{ opacity: 0, scale: 0.5, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.5, y: 20 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          onClick={scrollToTop}
          className="site-chrome-fab fixed w-12 h-12 rounded-xl flex items-center justify-center cursor-pointer group overflow-hidden shadow-lg shadow-[#A51C30]/20 hover:shadow-[#A51C30]/40 transition-shadow duration-300"
          aria-label="Back to top"
        >
          {/* Glass background */}
          <div className="absolute inset-0 bg-[#15314A]/80 backdrop-blur-xl group-hover:bg-[#15314A]/90 transition-colors duration-300" />
          {/* Subtle border */}
          <div className="absolute inset-0 rounded-xl border border-white/[0.08]" />
          {/* Crimson gradient accent on hover */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#A51C30]/0 to-[#A51C30]/0 group-hover:from-[#A51C30]/20 group-hover:to-[#C93A4E]/10 transition-all duration-500" />

          {/* Arrow icon with hover animation */}
          <motion.div
            animate={{ y: [0, -2, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="relative z-10"
          >
            <ArrowUp className="w-5 h-5 text-white/70 group-hover:text-white transition-colors duration-300" />
          </motion.div>

          {/* Hover shimmer sweep */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
