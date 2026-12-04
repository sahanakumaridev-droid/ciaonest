"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

export default function PageSection({
  children,
  className = "",
  bg = "white",
  id,
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });

  const bgClass =
    bg === "muted" ? "bg-[#FAFAFA]" : bg === "navy" ? "bg-[#15314A]" : "bg-white";

  return (
    <section
      id={id}
      ref={ref}
      className={`py-12 sm:py-16 lg:py-20 relative overflow-x-clip scroll-mt-24 ${bgClass} ${className}`}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10"
      >
        {children}
      </motion.div>
    </section>
  );
}
