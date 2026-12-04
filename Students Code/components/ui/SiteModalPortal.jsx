"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

/**
 * Portals modal UI to document.body so it stacks above site-chrome-nav (z-index 1100).
 */
export default function SiteModalPortal({ open, children }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!mounted) return null;

  return createPortal(children, document.body);
}
