import { useEffect, useState } from 'react';
import { User } from 'lucide-react';
import { cn } from '../../lib/utils';

/**
 * @param {string|null|undefined} name
 */
export function initialsFromName(name) {
  const trimmed = (name ?? '').trim();
  if (!trimmed || trimmed === 'Student' || trimmed === 'Guest') return null;
  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return parts[0].slice(0, 2).toUpperCase();
}

const SIZE_CLASS = {
  sm: 'w-10 h-10 text-xs',
  md: 'w-12 h-12 text-sm',
  lg: 'w-14 h-14 text-base',
};

/**
 * Student avatar with property image and initials fallbacks.
 * @param {{
 *   name?: string|null,
 *   avatarUrl?: string|null,
 *   propertyImageUrl?: string|null,
 *   size?: 'sm'|'md'|'lg',
 *   className?: string,
 * }} props
 */
export default function ThreadAvatar({
  name,
  avatarUrl,
  propertyImageUrl,
  size = 'md',
  className,
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  const candidates = [avatarUrl, propertyImageUrl].filter(Boolean);
  const src = candidates.find((url) => url !== failedSrc) ?? null;
  const initials = initialsFromName(name);

  useEffect(() => {
    setFailedSrc(null);
  }, [avatarUrl, propertyImageUrl, name]);

  return (
    <div
      className={cn(
        'rounded-full overflow-hidden shrink-0 ring-1 ring-[var(--border)] bg-[var(--muted)] flex items-center justify-center',
        SIZE_CLASS[size],
        className,
      )}
    >
      {src ? (
        <img
          src={src}
          alt=""
          className="w-full h-full object-cover"
          onError={() => setFailedSrc(src)}
        />
      ) : initials ? (
        <span className="font-bold text-theme-500 leading-none select-none">{initials}</span>
      ) : (
        <User className="w-[45%] h-[45%] text-[var(--muted-foreground)]" aria-hidden />
      )}
    </div>
  );
}
