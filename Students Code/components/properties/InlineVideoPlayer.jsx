"use client";

import { useEffect, useState } from "react";

/**
 * Plays remote videos via a blob URL so download managers (e.g. IDM)
 * don't intercept the direct /uploads/... file URL as a download.
 *
 * @param {{
 *   src: string,
 *   className?: string,
 *   poster?: string,
 * }} props
 */
export default function InlineVideoPlayer({ src, className, poster }) {
  const [playSrc, setPlaySrc] = useState(/** @type {string|null} */ (null));

  useEffect(() => {
    if (!src) return undefined;

    let cancelled = false;
    /** @type {string|null} */
    let objectUrl = null;
    const controller = new AbortController();

    setPlaySrc(null);

    (async () => {
      try {
        const res = await fetch(src, {
          signal: controller.signal,
          credentials: "omit",
          mode: "cors",
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const blob = await res.blob();
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setPlaySrc(objectUrl);
      } catch (err) {
        if (cancelled || err?.name === "AbortError") return;
        // Fallback: native src (may still be intercepted by IDM)
        setPlaySrc(src);
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [src]);

  if (!playSrc) {
    return (
      <div
        className={className}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0a1628",
          color: "rgba(255,255,255,0.7)",
          fontSize: 13,
          minHeight: 220,
        }}
        aria-busy="true"
      >
        Loading video…
      </div>
    );
  }

  return (
    // eslint-disable-next-line jsx-a11y/media-has-caption
    <video
      key={playSrc}
      src={playSrc}
      controls
      playsInline
      preload="metadata"
      controlsList="nodownload noplaybackrate"
      disablePictureInPicture
      poster={poster}
      className={className}
      onContextMenu={(e) => e.preventDefault()}
    />
  );
}
