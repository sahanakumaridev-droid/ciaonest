"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";

export default function AnchoredDropdown({
  open,
  anchorRef,
  panelRef,
  children,
  className = "",
  minWidth,
  offset = 8,
}) {
  const [position, setPosition] = useState(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open || !anchorRef?.current) {
      setPosition(null);
      return;
    }

    const updatePosition = () => {
      const rect = anchorRef.current.getBoundingClientRect();
      const viewportPad = 12;
      const maxWidth = window.innerWidth - viewportPad * 2;
      const desiredWidth = minWidth ? Math.max(rect.width, minWidth) : rect.width;
      const width = Math.min(desiredWidth, maxWidth);
      let left = rect.left;

      if (left + width > window.innerWidth - viewportPad) {
        left = Math.max(viewportPad, window.innerWidth - width - viewportPad);
      }
      if (left < viewportPad) {
        left = viewportPad;
      }

      setPosition({
        top: rect.bottom + offset,
        left,
        width,
      });
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, anchorRef, minWidth, offset]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && position && (
        <motion.div
          ref={panelRef}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className={className}
          style={{
            position: "fixed",
            top: position.top,
            left: position.left,
            width: position.width,
            zIndex: 9999,
          }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
