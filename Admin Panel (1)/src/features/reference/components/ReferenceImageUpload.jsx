import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Loader2 } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { resolveMediaUrl } from '../../../lib/mediaUrl';

const ACCEPT = 'image/jpeg,image/png,image/webp';
const MAX_MB = 5;

/**
 * @param {{
 *   label: string,
 *   imageUrl?: string|null,
 *   onUpload: (file: File) => Promise<void>,
 *   pending?: boolean,
 *   hint?: string,
 *   aspect?: 'square' | 'wide',
 *   fallbackText?: string,
 * }} props
 */
export default function ReferenceImageUpload({
  label,
  imageUrl,
  onUpload,
  pending = false,
  hint = 'JPG, PNG or WebP. Max 5MB.',
  aspect = 'square',
  fallbackText,
}) {
  const inputRef = useRef(null);
  const [error, setError] = useState('');
  const [imgError, setImgError] = useState(false);
  const resolved = resolveMediaUrl(imageUrl);

  useEffect(() => {
    setImgError(false);
  }, [resolved]);

  const handleFile = async (file) => {
    setError('');
    if (!file) return;
    if (!ACCEPT.split(',').includes(file.type)) {
      setError('Use JPG, PNG, or WebP');
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setError(`Image must be under ${MAX_MB}MB`);
      return;
    }
    try {
      await onUpload(file);
    } catch {
      setError('Upload failed');
    }
  };

  const showImage = Boolean(resolved) && !imgError;

  return (
    <div>
      <p className="text-xs font-bold text-[var(--foreground)] mb-1.5">{label}</p>
      <div className="flex items-start gap-3">
        <div
          className={cn(
            'relative overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--muted)] flex-shrink-0',
            aspect === 'wide' ? 'w-28 h-16' : 'w-20 h-20',
          )}
        >
          {showImage ? (
            <img
              src={resolved}
              alt=""
              className="w-full h-full object-cover"
              onError={() => setImgError(true)}
            />
          ) : fallbackText ? (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-theme-500/20 to-theme-600/30">
              <span className="text-xs font-bold text-theme-600">{fallbackText}</span>
            </div>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[var(--muted-foreground)]">
              <ImagePlus className="w-6 h-6 opacity-50" />
            </div>
          )}
          {pending && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <Loader2 className="w-5 h-5 text-white animate-spin" />
            </div>
          )}
        </div>
        <div>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (file) handleFile(file);
            }}
          />
          <button
            type="button"
            disabled={pending}
            onClick={() => inputRef.current?.click()}
            className="px-3 py-1.5 text-xs font-bold border border-[var(--border)] rounded-lg hover:bg-[var(--muted)] disabled:opacity-50"
          >
            {showImage ? 'Replace' : 'Upload'}
          </button>
          <p className="text-[11px] text-[var(--muted-foreground)] mt-1">{hint}</p>
          {error && <p className="text-[11px] text-destructive mt-0.5">{error}</p>}
        </div>
      </div>
    </div>
  );
}
