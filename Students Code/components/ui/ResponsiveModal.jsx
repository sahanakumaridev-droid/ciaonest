"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

export default function ResponsiveModal({
  isOpen,
  onClose,
  children,
  maxWidth = "max-w-lg",
  ariaLabel = "Dialog",
}) {
  const modalRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  const handleBackdropClick = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="site-chrome-modal fixed inset-0 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={handleBackdropClick}
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel}
        >
          <div className="absolute inset-0 bg-[#0A0F1A]/80 backdrop-blur-md" />

          <motion.div
            ref={modalRef}
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            className={`relative z-10 w-full ${maxWidth} max-h-[92dvh] sm:max-h-[min(90dvh,800px)] flex flex-col`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 w-9 h-9 rounded-full bg-[#15314A] border border-white/10 flex items-center justify-center text-white/60 hover:text-white hover:bg-[#A51C30] transition-colors shadow-lg"
              aria-label="Close dialog"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative flex flex-col max-h-[inherit] rounded-t-2xl sm:rounded-3xl overflow-hidden bg-[#0F1923] border border-white/[0.08] shadow-[0_25px_60px_rgba(0,0,0,0.5)]">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#A51C30] to-transparent shrink-0" />
              <div className="overflow-y-auto overscroll-contain flex-1 min-h-0">
                {children}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
