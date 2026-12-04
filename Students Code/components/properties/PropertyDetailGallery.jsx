"use client";

import { useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, Images, Video } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";
import Lightbox from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import Thumbnails from "yet-another-react-lightbox/plugins/thumbnails";
import Download from "yet-another-react-lightbox/plugins/download";
import VideoSlide from "yet-another-react-lightbox/plugins/video";
import InlineVideoPlayer from "@/components/properties/InlineVideoPlayer";
import "swiper/css";
import "swiper/css/pagination";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/thumbnails.css";
import "./property-media-gallery.css";

const LIGHTBOX_PLUGINS = [Zoom, Thumbnails, Download, VideoSlide];

function safeFilename(title, index, kind = "photo") {
  const base = (title || "property")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "property";
  return `${base}-${kind}-${index + 1}`;
}

/**
 * @param {{
 *   images?: string[],
 *   videos?: string[],
 *   title: string,
 *   featured?: boolean,
 *   verified?: boolean,
 * }} props
 */
export default function PropertyDetailGallery({
  images,
  videos = [],
  title,
  featured,
  verified,
}) {
  const swiperRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [navAtStart, setNavAtStart] = useState(true);
  const [navAtEnd, setNavAtEnd] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  const galleryItems = useMemo(() => {
    const photoUrls = images?.length ? images : [];
    const items = [
      ...photoUrls.map((src) => ({ type: "image", src })),
      ...(videos ?? []).filter(Boolean).map((src) => ({ type: "video", src })),
    ];
    return items;
  }, [images, videos]);

  const slides = useMemo(
    () =>
      galleryItems.map((item, index) => {
        if (item.type === "video") {
          return {
            type: "video",
            width: 1280,
            height: 720,
            sources: [{ src: item.src, type: "video/mp4" }],
            // No download entry — avoids download-manager auto-grab
          };
        }
        return {
          src: item.src,
          thumbnail: item.src,
          download: {
            url: item.src,
            filename: `${safeFilename(title, index, "photo")}.jpg`,
          },
        };
      }),
    [galleryItems, title],
  );

  const hasMultiple = galleryItems.length > 1;
  const photoCount = galleryItems.filter((i) => i.type === "image").length;
  const videoCount = galleryItems.filter((i) => i.type === "video").length;

  const syncDrawerNav = (instance) => {
    setActiveIndex(instance.activeIndex);
    setNavAtStart(instance.isBeginning);
    setNavAtEnd(instance.isEnd);
  };

  return (
    <div className="property-media-gallery property-media-gallery--detail">
      <div className="property-media-gallery__frame rounded-2xl overflow-hidden border border-[#15314A]/10 bg-[#e8edf2]">
        {galleryItems.length === 0 ? (
          <div className="flex min-h-[240px] items-center justify-center px-6 py-16 text-center text-sm font-semibold uppercase tracking-wide text-[#7A8FA3]">
            No photos for this listing
          </div>
        ) : (
        <Swiper
          modules={[Pagination]}
          loop={false}
          onSwiper={(instance) => {
            swiperRef.current = instance;
            syncDrawerNav(instance);
          }}
          onSlideChange={syncDrawerNav}
          pagination={hasMultiple ? { clickable: true, dynamicBullets: true } : false}
          spaceBetween={0}
          slidesPerView={1}
          className="property-media-gallery__swiper"
        >
          {galleryItems.map((item, index) => (
            <SwiperSlide key={`${item.type}-${item.src}-${index}`}>
              {item.type === "video" ? (
                <div className="property-media-gallery__slide-btn property-media-gallery__slide-btn--video">
                  <InlineVideoPlayer
                    src={item.src}
                    className="property-media-gallery__slide-video"
                  />
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(index)}
                    className="property-media-gallery__expand-hint"
                    aria-label={`Open gallery — ${title} video ${index + 1}`}
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    View gallery
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  className="property-media-gallery__slide-btn"
                  aria-label={`Open gallery — ${title} photo ${index + 1} of ${galleryItems.length}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.src}
                    alt={`${title} — photo ${index + 1}`}
                    className="property-media-gallery__slide-img"
                    loading={index === 0 ? "eager" : "lazy"}
                  />
                  <span className="property-media-gallery__expand-hint">
                    <Maximize2 className="w-3.5 h-3.5" />
                    View gallery
                  </span>
                </button>
              )}
            </SwiperSlide>
          ))}
        </Swiper>
        )}

        {(featured || verified) && (
          <div className="property-media-gallery__badges">
            {featured && (
              <span className="badge-shimmer text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full text-white shadow-md">
                Featured
              </span>
            )}
            {verified && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-600/95 text-white text-[10px] font-bold uppercase tracking-wide shadow-md">
                Verified
              </span>
            )}
          </div>
        )}

        {hasMultiple && (
          <>
            <button
              type="button"
              className="property-media-gallery__nav property-media-gallery__nav--prev"
              aria-label="Previous media"
              disabled={navAtStart}
              onClick={() => swiperRef.current?.slidePrev()}
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={2.5} />
            </button>
            <button
              type="button"
              className="property-media-gallery__nav property-media-gallery__nav--next"
              aria-label="Next media"
              disabled={navAtEnd}
              onClick={() => swiperRef.current?.slideNext()}
            >
              <ChevronRight className="w-5 h-5" strokeWidth={2.5} />
            </button>
            <span className="property-media-gallery__counter">
              {galleryItems[activeIndex]?.type === "video" ? (
                <Video className="w-3.5 h-3.5" />
              ) : (
                <Images className="w-3.5 h-3.5" />
              )}
              {activeIndex + 1}/{galleryItems.length}
            </span>
          </>
        )}
      </div>

      {hasMultiple && (
        <p className="text-xs text-[#6B7280] mt-3 text-center">
          {photoCount > 0 && `${photoCount} photo${photoCount === 1 ? "" : "s"}`}
          {photoCount > 0 && videoCount > 0 && " · "}
          {videoCount > 0 && `${videoCount} video${videoCount === 1 ? "" : "s"}`}
          {" — swipe for more"}
        </p>
      )}

      <Lightbox
        open={lightboxIndex >= 0}
        close={() => setLightboxIndex(-1)}
        index={lightboxIndex}
        slides={slides}
        plugins={LIGHTBOX_PLUGINS}
        zoom={{
          maxZoomPixelRatio: 3,
          scrollToZoom: true,
          doubleClickMaxStops: 3,
        }}
        thumbnails={{
          position: "bottom",
          width: 80,
          height: 56,
          padding: 2,
          gap: 8,
          border: 2,
          borderRadius: 8,
          borderColor: "rgba(255,255,255,0.35)",
          imageFit: "cover",
          vignette: false,
        }}
        toolbar={{
          buttons: ["zoom", "download", "prev", "next", "close"],
        }}
        carousel={{ finite: true }}
        styles={{
          root: { zIndex: 12000 },
          container: { zIndex: 12000 },
        }}
      />
    </div>
  );
}
