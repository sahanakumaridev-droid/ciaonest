import { resolveMediaUrl } from '../../../lib/mediaUrl';

/**
 * @param {{
 *   name: string,
 *   shortName?: string,
 *   logoUrl?: string|null,
 *   thumbnailUrl?: string|null,
 *   accentColor?: string,
 *   areas?: { name: string }[],
 * }} props
 */
export default function UniversityCardPreview({
  name,
  shortName,
  logoUrl,
  thumbnailUrl,
  accentColor = '#1B3A5C',
  areas = [],
}) {
  const logo = resolveMediaUrl(logoUrl);
  const thumb = resolveMediaUrl(thumbnailUrl);
  const areaLine = areas.map((a) => a.name).filter(Boolean).join(' · ');

  return (
    <div className="rounded-xl border border-[var(--border)] overflow-hidden bg-[var(--card)]">
      <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)] px-3 pt-3">
        Student home preview
      </p>

      {thumb ? (
        <div className="relative m-3 rounded-xl overflow-hidden aspect-[4/5] shadow-md">
          <img src={thumb} alt="" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/10" />
          <div className="absolute inset-0 p-4 flex flex-col justify-end">
            <div className="w-12 h-12 rounded-lg bg-white/95 shadow border border-white/40 flex items-center justify-center overflow-hidden mb-2">
              {logo ? (
                <img src={logo} alt="" className="w-full h-full object-contain p-1" />
              ) : (
                <span className="text-lg font-black text-[var(--foreground)]">
                  {shortName?.charAt(0) || name.charAt(0)}
                </span>
              )}
            </div>
            <p className="font-bold text-sm text-white truncate">{shortName || name}</p>
            <p className="text-xs text-white/75 truncate">{name}</p>
            {areaLine && (
              <p className="text-[11px] mt-2 text-white/65 truncate">{areaLine}</p>
            )}
          </div>
          <div
            className="absolute bottom-0 left-0 right-0 h-[3px]"
            style={{ backgroundColor: accentColor }}
          />
        </div>
      ) : (
        <div
          className="m-3 rounded-xl p-4 text-white shadow-md"
          style={{ background: `linear-gradient(135deg, ${accentColor} 0%, ${accentColor}cc 100%)` }}
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-white/20 flex items-center justify-center overflow-hidden flex-shrink-0">
              {logo ? (
                <img src={logo} alt="" className="w-full h-full object-contain p-1" />
              ) : (
                <span className="text-lg font-black">{shortName?.charAt(0) || name.charAt(0)}</span>
              )}
            </div>
            <div className="min-w-0">
              <p className="font-bold text-sm truncate">{shortName || name}</p>
              <p className="text-xs opacity-90 truncate">{name}</p>
            </div>
          </div>
          {areaLine && <p className="text-[11px] mt-3 opacity-85 truncate">{areaLine}</p>}
        </div>
      )}
    </div>
  );
}
