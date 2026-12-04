import { useEffect, useRef, useState, useCallback } from "react";

export function useListboxKeyboard({ open, setOpen, items, onSelect, resetKey = "" }) {
  const [highlightIndex, setHighlightIndex] = useState(0);
  const optionRefs = useRef([]);

  useEffect(() => {
    setHighlightIndex(0);
  }, [resetKey, open]);

  useEffect(() => {
    if (!open || items.length === 0) return;
    optionRefs.current[highlightIndex]?.scrollIntoView({ block: "nearest" });
  }, [highlightIndex, open, items.length]);

  const handleListKeyDown = useCallback(
    (e) => {
      if (items.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlightIndex((i) => Math.min(i + 1, items.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlightIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        const item = items[highlightIndex];
        if (item) onSelect(item);
      } else if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
      } else if (e.key === "Home") {
        e.preventDefault();
        setHighlightIndex(0);
      } else if (e.key === "End") {
        e.preventDefault();
        setHighlightIndex(items.length - 1);
      }
    },
    [items, highlightIndex, onSelect, setOpen],
  );

  const openFromTrigger = useCallback(
    (e) => {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setOpen(true);
      }
    },
    [setOpen],
  );

  return {
    highlightIndex,
    optionRefs,
    handleListKeyDown,
    openFromTrigger,
    setHighlightIndex,
  };
}
