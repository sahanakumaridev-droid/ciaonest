"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import SignInForm from "@/components/auth/SignInForm";
import SignUpForm from "@/components/auth/SignUpForm";

function AuthForms({ view, setView, onClose }) {
  return (
    <AnimatePresence mode="wait">
      {view === "signin" ? (
        <SignInForm
          key="signin"
          onSwitch={() => setView("signup")}
          onClose={onClose}
        />
      ) : (
        <SignUpForm
          key="signup"
          onSwitch={() => setView("signin")}
          onClose={onClose}
        />
      )}
    </AnimatePresence>
  );
}

export default function AuthModal({ isOpen, onClose, initialView = "signin" }) {
  const [view, setView] = useState(initialView);
  const modalRef = useRef(null);

  useEffect(() => {
    if (isOpen) setView(initialView);
  }, [isOpen, initialView]);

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
          transition={{ duration: 0.3 }}
          className="site-chrome-modal fixed inset-0 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={handleBackdropClick}
        >
          <div className="absolute inset-0 bg-[#0A0F1A]/80 backdrop-blur-lg" />
          <div className="hidden sm:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(500px,90vw)] h-[min(500px,90vw)] rounded-full bg-[#A51C30]/10 blur-[120px] pointer-events-none" />
          <div className="hidden sm:block absolute top-1/3 left-1/3 w-[300px] h-[300px] rounded-full bg-[#15314A]/15 blur-[100px] pointer-events-none" />

          <motion.div
            ref={modalRef}
            initial={{ scale: 0.96, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.96, y: 24, opacity: 0 }}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 28,
            }}
            className="relative w-full max-w-md z-10 max-h-[92dvh] sm:max-h-[min(90dvh,720px)] flex flex-col"
          >
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onClose}
              className="absolute top-3 right-3 sm:top-4 sm:right-4 z-30 w-9 h-9 rounded-full bg-[#15314A] border border-white/[0.1] flex items-center justify-center text-white/40 hover:text-white hover:bg-[#A51C30] hover:border-[#A51C30]/50 shadow-lg shadow-black/30 transition-all duration-300"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </motion.button>

            <div className="relative flex flex-col max-h-[inherit] min-h-0 rounded-t-2xl sm:rounded-3xl overflow-hidden bg-[#0F1923] border border-white/[0.08] shadow-[0_25px_60px_rgba(0,0,0,0.5)]">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#A51C30] to-transparent shrink-0 pointer-events-none" />

              <div className="relative px-4 sm:px-6 pt-5 sm:pt-6 pb-0 shrink-0">
                <div className="flex gap-1 p-1 bg-white/[0.03] rounded-xl border border-white/[0.05]">
                  {["signin", "signup"].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setView(v)}
                      className={`
                        relative flex-1 py-2.5 text-xs sm:text-[13px] font-semibold rounded-lg transition-colors duration-300
                        ${view === v ? "text-white" : "text-white/30 hover:text-white/50"}
                      `}
                    >
                      {view === v && (
                        <motion.div
                          layoutId="auth-tab"
                          className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#A51C30]/25 to-[#C93A4E]/15 border border-[#A51C30]/20"
                          transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        />
                      )}
                      <span className="relative z-10">
                        {v === "signin" ? "Sign In" : "Sign Up"}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="px-4 sm:px-6 pt-4 sm:pt-5 pb-6 sm:pb-7 overflow-y-auto overscroll-contain flex-1 min-h-0">
                <Suspense fallback={null}>
                  <AuthForms view={view} setView={setView} onClose={onClose} />
                </Suspense>
              </div>

              <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
