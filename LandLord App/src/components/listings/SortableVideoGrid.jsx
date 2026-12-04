import { useCallback, useEffect, useRef, useState } from 'react';
import { GripVertical, Trash2 } from 'lucide-react';
import { cn } from '../../lib/utils';

function arrayMove(list, from, to) {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/**
 * Play remote videos via blob URL to avoid IDM auto-download interception.
 * @param {{ src: string, className?: string }} props
 */
function BlobVideo({ src, className }) {
  const [playSrc, setPlaySrc] = useState(/** @type {string|null} */ (null));

  useEffect(() => {
    if (!src) return undefined;
    if (src.startsWith('blob:')) {
      setPlaySrc(src);
      return undefined;
    }

    let cancelled = false;
    /** @type {string|null} */
    let objectUrl = null;
    const controller = new AbortController();

    (async () => {
      try {
        const res = await fetch(src, { signal: controller.signal, mode: 'cors', credentials: 'omit' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const blob = await res.blob();
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setPlaySrc(objectUrl);
      } catch {
        if (!cancelled) setPlaySrc(src);
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [src]);

  if (!playSrc) {
    return <div className={cn(className, 'flex items-center justify-center text-xs text-white/60')}>Loading…</div>;
  }

  return (
    <video
      key={playSrc}
      src={playSrc}
      controls
      playsInline
      preload="metadata"
      controlsList="nodownload"
      className={className}
      onContextMenu={(e) => e.preventDefault()}
    />
  );
}

/**
 * @param {{
 *   items: Array<{ key: string, previewUrl: string, onRemove: () => void }>,
 *   onReorder: (items: typeof items) => void,
 *   disabled?: boolean,
 * }} props
 */
export default function SortableVideoGrid({ items, onReorder, disabled = false }) {
  const itemRefs = useRef([]);
  const itemsRef = useRef(items);
  const [dragIndex, setDragIndex] = useState(null);
  const [overIndex, setOverIndex] = useState(null);

  itemsRef.current = items;

  const resolveOverIndex = useCallback((clientX, clientY) => {
    for (let i = 0; i < itemRefs.current.length; i += 1) {
      const el = itemRefs.current[i];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (
        clientX >= rect.left
        && clientX <= rect.right
        && clientY >= rect.top
        && clientY <= rect.bottom
      ) {
        return i;
      }
    }
    return null;
  }, []);

  useEffect(() => {
    if (dragIndex === null) return undefined;

    const onMove = (event) => {
      const idx = resolveOverIndex(event.clientX, event.clientY);
      if (idx !== null) setOverIndex(idx);
    };

    const onUp = () => {
      setDragIndex((active) => {
        setOverIndex((over) => {
          if (active !== null && over !== null && active !== over) {
            onReorder(arrayMove(itemsRef.current, active, over));
          }
          return null;
        });
        return null;
      });
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [dragIndex, onReorder, resolveOverIndex]);

  const startDrag = (index, event) => {
    if (disabled || items.length < 2) return;
    event.preventDefault();
    setDragIndex(index);
    setOverIndex(index);
  };

  if (!items.length) return null;

  return (
    <div className="space-y-2">
      <p className="text-[10px] text-[var(--muted-foreground)]">
        Drag videos to reorder. The first video plays first in the listing gallery.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {items.map((item, index) => (
          <div
            key={item.key}
            ref={(el) => {
              itemRefs.current[index] = el;
            }}
            className={cn(
              'relative rounded-xl overflow-hidden border border-[var(--border)] bg-black',
              dragIndex === index && 'opacity-60 scale-[0.98] z-10',
              overIndex === index && dragIndex !== null && dragIndex !== index && 'ring-2 ring-theme-500',
            )}
          >
            <BlobVideo
              src={item.previewUrl}
              className="w-full max-h-48 object-contain bg-black pointer-events-auto"
            />

            {!disabled && items.length > 1 && (
              <button
                type="button"
                onPointerDown={(event) => startDrag(index, event)}
                className="absolute bottom-2 left-2 w-8 h-8 rounded-lg bg-black/60 text-white flex items-center justify-center touch-none cursor-grab active:cursor-grabbing"
                aria-label={`Drag to reorder video ${index + 1}`}
              >
                <GripVertical className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              disabled={disabled}
              onClick={item.onRemove}
              className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-destructive transition-colors disabled:opacity-50"
              aria-label="Remove video"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
