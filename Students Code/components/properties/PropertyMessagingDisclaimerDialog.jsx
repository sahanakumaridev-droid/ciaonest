"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, MessageCircle, ShieldAlert } from "lucide-react";
import { MESSAGING_DISCLAIMER_POINTS } from "@/lib/properties/messagingPolicy";
import SiteModalPortal from "@/components/ui/SiteModalPortal";

/**
 * @param {{
 *   open: boolean,
 *   onClose: () => void,
 *   onAccept: (rememberSession: boolean) => void,
 *   propertyTitle?: string,
 * }} props
 */
export default function PropertyMessagingDisclaimerDialog({
  open,
  onClose,
  onAccept,
  propertyTitle,
}) {
  const [acknowledged, setAcknowledged] = useState(false);
  const [rememberSession, setRememberSession] = useState(true);

  const handleClose = () => {
    setAcknowledged(false);
    onClose();
  };

  const handleAccept = () => {
    if (!acknowledged) return;
    onAccept(rememberSession);
    setAcknowledged(false);
  };

  return (
    <SiteModalPortal open={open}>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="site-chrome-modal fixed inset-0 flex items-end sm:items-center justify-center p-4 bg-[#0A0F1A]/75 backdrop-blur-sm"
            onClick={handleClose}
          >
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-white border border-[#15314A]/10 shadow-xl overflow-hidden"
            role="dialog"
            aria-labelledby="messaging-disclaimer-title"
            aria-modal="true"
          >
            <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-[#15314A]/8 bg-[#FAFBFC]">
              <div className="flex items-start gap-3 min-w-0">
                <span className="flex-shrink-0 w-10 h-10 rounded-xl bg-[#A51C30]/10 text-[#A51C30] flex items-center justify-center">
                  <ShieldAlert className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <h2 id="messaging-disclaimer-title" className="text-lg font-bold text-[#15314A]">
                    Before you message
                  </h2>
                  {propertyTitle && (
                    <p className="text-xs text-[#6B7280] mt-0.5 truncate">{propertyTitle}</p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-[#15314A] shrink-0"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-sm text-[#6B7280] leading-relaxed">
                CiaoNest connects students and landlords through secure in-app messaging only.
                Please read before starting a conversation:
              </p>

              <ul className="space-y-3">
                {MESSAGING_DISCLAIMER_POINTS.map((point) => (
                  <li
                    key={point.slice(0, 40)}
                    className="flex gap-2.5 text-sm text-[#15314A]/90 leading-relaxed"
                  >
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#A51C30] shrink-0" />
                    {point}
                  </li>
                ))}
              </ul>

              <label className="flex items-start gap-2.5 cursor-pointer rounded-xl border border-[#15314A]/10 bg-[#FAFBFC] p-3">
                <input
                  type="checkbox"
                  checked={acknowledged}
                  onChange={(e) => setAcknowledged(e.target.checked)}
                  className="mt-0.5 rounded border-[#15314A]/20 text-[#A51C30] focus:ring-[#A51C30]/30"
                />
                <span className="text-sm text-[#15314A] leading-relaxed">
                  I understand that off-platform contact is not supported, I accept the risks of
                  any direct deal outside CiaoNest, I agree to use in-app messaging only, and I
                  understand CiaoNest may block my account for this action.
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-xs text-[#6B7280]">
                <input
                  type="checkbox"
                  checked={rememberSession}
                  onChange={(e) => setRememberSession(e.target.checked)}
                  className="rounded border-[#15314A]/20 text-[#A51C30] focus:ring-[#A51C30]/30"
                />
                Don&apos;t show again this session
              </label>

              <button
                type="button"
                onClick={handleAccept}
                disabled={!acknowledged}
                className="btn-primary w-full py-3 text-sm disabled:opacity-50 inline-flex justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 relative z-10" />
                <span className="relative z-10">I agree — start messaging</span>
              </button>
            </div>
          </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </SiteModalPortal>
  );
}
