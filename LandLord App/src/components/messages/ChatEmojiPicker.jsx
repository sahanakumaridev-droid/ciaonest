import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import EmojiPicker, { Theme } from 'emoji-picker-react';
import { useTheme } from '../../contexts/ThemeContext';

const PICKER_WIDTH = 320;
const PICKER_HEIGHT = 400;

/**
 * @param {{
 *   open: boolean,
 *   onClose: () => void,
 *   onSelect: (emoji: string) => void,
 *   containerRef?: import('react').RefObject<HTMLElement|null>,
 * }} props
 */
export default function ChatEmojiPicker({ open, onClose, onSelect, containerRef }) {
  const panelRef = useRef(null);
  const { resolvedTheme } = useTheme();
  const [coords, setCoords] = useState(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useLayoutEffect(() => {
    if (!open || !containerRef?.current) {
      setCoords(null);
      return;
    }

    const rect = containerRef.current.getBoundingClientRect();
    let top = rect.top - PICKER_HEIGHT - 8;
    const left = Math.min(rect.left, window.innerWidth - PICKER_WIDTH - 8);

    if (top < 8) {
      top = rect.bottom + 8;
    }

    setCoords({
      top: Math.max(8, top),
      left: Math.max(8, left),
    });
  }, [open, containerRef]);

  useEffect(() => {
    if (!open) return undefined;

    const onPointerDown = (event) => {
      const anchor = containerRef?.current;
      const panel = panelRef.current;
      if (anchor?.contains(event.target) || panel?.contains(event.target)) return;
      onClose();
    };

    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [open, onClose, containerRef]);

  if (!open || !mounted || !coords) return null;

  return createPortal(
    <div
      ref={panelRef}
      className="chat-emoji-picker-root fixed z-[2000] shadow-lg rounded-xl"
      style={{ top: coords.top, left: coords.left }}
    >
      <EmojiPicker
        onEmojiClick={(data) => {
          onSelect(data.emoji);
          onClose();
        }}
        theme={resolvedTheme === 'dark' ? Theme.DARK : Theme.LIGHT}
        width={PICKER_WIDTH}
        height={PICKER_HEIGHT}
        searchPlaceholder="Search emoji…"
        previewConfig={{ showPreview: false }}
      />
    </div>,
    document.body,
  );
}
