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
 * @param {{
 *   items: Array<{ key: string, previewUrl: string, onRemove: () => void }>,
 *   onReorder: (items: typeof items) => void,
 *   disabled?: boolean,
 * }} props
 */
export default function SortableImageGrid({ items, onReorder, disabled = false }) {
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
        Drag photos to reorder. The first photo is the cover image.
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {items.map((item, index) => (
          <div
            key={item.key}
            ref={(el) => {
              itemRefs.current[index] = el;
            }}
            className={cn(
              'relative aspect-[4/3] rounded-lg overflow-hidden border border-[var(--border)] bg-[var(--muted)]/20',
              dragIndex === index && 'opacity-60 scale-[0.98] z-10',
              overIndex === index && dragIndex !== null && dragIndex !== index && 'ring-2 ring-theme-500',
            )}
          >
            <img src={item.previewUrl} alt="" className="w-full h-full object-cover pointer-events-none select-none" draggable={false} />

            {index === 0 && (
              <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded-md bg-theme-500 text-white text-[9px] font-bold uppercase tracking-wide">
                Cover
              </span>
            )}

            {!disabled && items.length > 1 && (
              <button
                type="button"
                onPointerDown={(event) => startDrag(index, event)}
                className="absolute bottom-1 left-1 w-8 h-8 rounded-lg bg-black/60 text-white flex items-center justify-center touch-none cursor-grab active:cursor-grabbing"
                aria-label={`Drag to reorder photo ${index + 1}`}
              >
                <GripVertical className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              disabled={disabled}
              onClick={item.onRemove}
              className="absolute top-1 right-1 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-destructive transition-colors disabled:opacity-50"
              aria-label="Remove photo"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
