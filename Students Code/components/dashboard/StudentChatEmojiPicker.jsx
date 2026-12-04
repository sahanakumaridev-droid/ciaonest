"use client";

import { useEffect, useRef, useState } from "react";
import EmojiPicker, { Theme } from "emoji-picker-react";

/**
 * @param {{
 *   open: boolean,
 *   onClose: () => void,
 *   onSelect: (emoji: string) => void,
 *   containerRef?: import("react").RefObject<HTMLElement | null>,
 * }} props
 */
export default function StudentChatEmojiPicker({ open, onClose, onSelect, containerRef }) {
  const ref = useRef(null);
  const [theme, setTheme] = useState(Theme.LIGHT);
  const [pickerWidth, setPickerWidth] = useState(320);
  const [pickerHeight, setPickerHeight] = useState(400);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => setTheme(mq.matches ? Theme.DARK : Theme.LIGHT);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const syncSize = () => {
      setPickerWidth(Math.min(320, Math.max(260, window.innerWidth - 24)));
      setPickerHeight(Math.min(400, Math.max(280, window.innerHeight * 0.42)));
    };
    syncSize();
    window.addEventListener("resize", syncSize);
    return () => window.removeEventListener("resize", syncSize);
  }, []);

  useEffect(() => {
    if (!open) return undefined;

    const onPointerDown = (event) => {
      const root = containerRef?.current ?? ref.current;
      if (root?.contains(event.target)) return;
      onClose();
    };

    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open, onClose, containerRef]);

  if (!open) return null;

  return (
    <div
      ref={ref}
      className="absolute bottom-full right-0 sm:left-0 sm:right-auto mb-2 z-30 shadow-xl rounded-xl overflow-hidden max-w-[calc(100vw-1.5rem)]"
    >
      <EmojiPicker
        onEmojiClick={(data) => {
          onSelect(data.emoji);
          onClose();
        }}
        theme={theme}
        width={pickerWidth}
        height={pickerHeight}
        searchPlaceholder="Search emoji…"
        previewConfig={{ showPreview: false }}
        lazyLoadEmojis
      />
    </div>
  );
}
