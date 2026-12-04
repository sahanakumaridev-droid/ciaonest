import { useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination } from 'swiper/modules';
import Lightbox from 'yet-another-react-lightbox';
import Zoom from 'yet-another-react-lightbox/plugins/zoom';
import Thumbnails from 'yet-another-react-lightbox/plugins/thumbnails';
import Download from 'yet-another-react-lightbox/plugins/download';
import { cn } from '../../lib/utils';
import 'swiper/css';
import 'swiper/css/pagination';
import 'yet-another-react-lightbox/styles.css';
import 'yet-another-react-lightbox/plugins/thumbnails.css';
import './property-media-gallery.css';

/** Above DetailDrawer (z-[10000]) */
const LIGHTBOX_Z_INDEX = 11000;

const LIGHTBOX_PLUGINS = [Zoom, Thumbnails, Download];

function safeFilename(title, index) {
  const base = (title || 'property')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'property';
  return `${base}-photo-${index + 1}.jpg`;
}

/**
 * Property images: Swiper in the drawer, lightbox gallery with thumbnails, zoom, download.
 * @param {{ media?: Array<{ id?: number|string, url?: string, sortOrder?: number }>, coverImage?: string|null, title?: string, className?: string }} props
 */
export default function PropertyMediaGallery({ media = [], coverImage, title = 'Property', className }) {
  const swiperRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [navAtStart, setNavAtStart] = useState(true);
  const [navAtEnd, setNavAtEnd] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  const syncDrawerNav = (instance) => {
    setActiveIndex(instance.activeIndex);
    setNavAtStart(instance.isBeginning);
    setNavAtEnd(instance.isEnd);
  };

  const images = useMemo(() => {
    const sorted = [...media]
      .filter((m) => !m.type || m.type === 'IMAGE')
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
    const urls = sorted.map((m) => m.url).filter(Boolean);
    if (urls.length) return urls;
    if (coverImage) return [coverImage];
    return [];
  }, [media, coverImage]);

  const slides = useMemo(
    () =>
      images.map((src, index) => ({
        src,
        thumbnail: src,
        download: {
          url: src,
          filename: safeFilename(title, index),
        },
      })),
    [images, title],
  );

  const hasMultiple = images.length > 1;

  if (!images.length) return null;

  return (
    <div className={cn('property-media-gallery', className)}>
      <div className="property-media-gallery__frame">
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
          className="property-media-gallery__swiper rounded-xl border border-[var(--border)] overflow-hidden bg-[var(--muted)]"
        >
          {images.map((src, index) => (
            <SwiperSlide key={`${src}-${index}`}>
              <button
                type="button"
                onClick={() => setLightboxIndex(index)}
                className="property-media-gallery__slide-btn"
                aria-label={`Open gallery — ${title} photo ${index + 1} of ${images.length}`}
              >
                <img
                  src={src}
                  alt=""
                  className="property-media-gallery__slide-img"
                  loading={index === 0 ? 'eager' : 'lazy'}
                />
                <span className="property-media-gallery__expand-hint">
                  <Maximize2 className="w-3.5 h-3.5" />
                  View gallery
                </span>
              </button>
            </SwiperSlide>
          ))}
        </Swiper>

        {hasMultiple && (
          <>
            <button
              type="button"
              className="property-media-gallery__nav property-media-gallery__nav--prev"
              aria-label="Previous photo"
              disabled={navAtStart}
              onClick={() => swiperRef.current?.slidePrev()}
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={2.5} />
            </button>
            <button
              type="button"
              className="property-media-gallery__nav property-media-gallery__nav--next"
              aria-label="Next photo"
              disabled={navAtEnd}
              onClick={() => swiperRef.current?.slideNext()}
            >
              <ChevronRight className="w-5 h-5" strokeWidth={2.5} />
            </button>
            <span className="property-media-gallery__counter" aria-hidden>
              {activeIndex + 1} / {images.length}
            </span>
          </>
        )}
      </div>

      {hasMultiple && (
        <p className="text-[10px] text-[var(--muted-foreground)] mt-1.5 text-center">
          {images.length} photos — tap image for full gallery with zoom &amp; download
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
          position: 'bottom',
          width: 80,
          height: 56,
          padding: 2,
          gap: 8,
          border: 2,
          borderRadius: 8,
          borderColor: 'rgba(255,255,255,0.35)',
          imageFit: 'cover',
          vignette: false,
        }}
        toolbar={{
          buttons: ['zoom', 'download', 'prev', 'next', 'close'],
        }}
        carousel={{ finite: true }}
        styles={{
          root: { zIndex: LIGHTBOX_Z_INDEX },
          container: { zIndex: LIGHTBOX_Z_INDEX },
        }}
      />
    </div>
  );
}
