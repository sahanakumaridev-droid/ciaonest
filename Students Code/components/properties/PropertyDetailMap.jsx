"use client";

import { useEffect, useRef, useState } from "react";
import {
  getGoogleMapsApiKey,
  getGoogleMapsMapId,
  loadGoogleMaps,
  formatGoogleMapsError,
  triggerMapResize,
} from "@/lib/googleMaps";

const FOCUS_ZOOM = 15;

/**
 * Read-only Google Map for a single property location.
 * @param {{ lat: number|null, lng: number|null, title: string }} props
 */
export default function PropertyDetailMap({ lat, lng, title }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const [mapError, setMapError] = useState("");

  useEffect(() => {
    if (lat == null || lng == null || !containerRef.current) return;

    let cancelled = false;

    (async () => {
      try {
        const maps = await loadGoogleMaps(getGoogleMapsApiKey());
        if (cancelled || !containerRef.current) return;

        if (markerRef.current) {
          markerRef.current.map = null;
          markerRef.current = null;
        }

        const preferredMapId = getGoogleMapsMapId();
        const mapIdsToTry = preferredMapId === "DEMO_MAP_ID"
          ? ["DEMO_MAP_ID"]
          : ["DEMO_MAP_ID", preferredMapId];

        let map = null;
        let lastErr = null;
        for (const mapId of mapIdsToTry) {
          try {
            containerRef.current.innerHTML = "";
            map = new maps.Map(containerRef.current, {
              center: { lat, lng },
              zoom: FOCUS_ZOOM,
              mapId,
              disableDefaultUI: true,
              zoomControl: true,
              gestureHandling: "cooperative",
              clickableIcons: false,
            });
            break;
          } catch (err) {
            lastErr = err;
          }
        }

        if (!map) throw lastErr ?? new Error("Could not create Google Map");

        const pin = document.createElement("div");
        pin.className = "property-detail-map-pin";
        pin.innerHTML = '<span aria-hidden="true"></span>';

        markerRef.current = new maps.AdvancedMarkerElement({
          map,
          position: { lat, lng },
          content: pin,
          title,
        });

        mapRef.current = map;
        requestAnimationFrame(() => triggerMapResize(map));
        setMapError("");
      } catch (err) {
        if (!cancelled) {
          setMapError(formatGoogleMapsError(err));
        }
      }
    })();

    return () => {
      cancelled = true;
      if (markerRef.current) {
        markerRef.current.map = null;
        markerRef.current = null;
      }
      mapRef.current = null;
    };
  }, [lat, lng, title]);

  if (lat == null || lng == null) {
    return (
      <div className="property-detail-map property-detail-map--empty">
        <p className="text-sm text-[#6B7280]">Exact map location is not available for this listing.</p>
      </div>
    );
  }

  return (
    <div
      className="property-detail-map relative"
      role="img"
      aria-label={`Map showing location of ${title}`}
    >
      <div ref={containerRef} className="h-full w-full min-h-[200px]" />
      {mapError ? (
        <div className="absolute inset-0 flex items-center justify-center bg-[#f3f5f7] px-4 text-center text-sm text-[#6B7280]">
          {mapError}
        </div>
      ) : null}
    </div>
  );
}
