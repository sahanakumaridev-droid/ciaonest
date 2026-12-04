"use client";

import { useEffect, useRef, useState } from "react";
import {
  getGoogleMapsApiKey,
  getGoogleMapsMapId,
  loadGoogleMaps,
  formatGoogleMapsError,
  triggerMapResize,
} from "@/lib/googleMaps";
import MapUnavailableOverlay from "@/components/properties/MapUnavailableOverlay";

const ISLAMABAD_CENTER = { lat: 33.6844, lng: 73.0479 };
const DEFAULT_ZOOM = 12;
const FOCUS_ZOOM = 15;
/** Listings farther apart than this are in different metros — avoid zooming out to fit all. */
const MAX_LAT_SPAN = 1.2;
const MAX_LNG_SPAN = 0.6;

function boundsTooWide(properties) {
  if (properties.length < 2) return false;
  const lats = properties.map((p) => p.lat);
  const lngs = properties.map((p) => p.lng);
  return (
    Math.max(...lats) - Math.min(...lats) > MAX_LAT_SPAN
    || Math.max(...lngs) - Math.min(...lngs) > MAX_LNG_SPAN
  );
}

function focusProperty(properties, selectedId, hoveredId) {
  return (
    properties.find((p) => p.id === selectedId)
    ?? properties.find((p) => p.id === hoveredId)
    ?? properties[0]
  );
}

function formatPinPrice(rent) {
  if (rent >= 1000) {
    const k = Math.round(rent / 1000);
    return `${k}k`;
  }
  return `${rent}`;
}

function createPricePinElement(property, active) {
  const wrap = document.createElement("div");
  wrap.className = `property-map-pin${active ? " property-map-pin--active" : ""}`;
  wrap.setAttribute("role", "button");
  wrap.tabIndex = 0;
  wrap.innerHTML = `
    <span class="property-map-pin__price">PKR ${formatPinPrice(property.rent)}</span>
    <span class="property-map-pin__tail" aria-hidden="true"></span>
  `;
  return wrap;
}

export default function PropertiesMap({
  properties,
  selectedId,
  hoveredId,
  onSelectProperty,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const mapsRef = useRef(null);
  const markersRef = useRef(/** @type {Map<number, object>} */ (new Map()));
  const onSelectRef = useRef(onSelectProperty);
  onSelectRef.current = onSelectProperty;

  const [mapError, setMapError] = useState("");
  const [mapReady, setMapReady] = useState(false);
  const [overlayDismissed, setOverlayDismissed] = useState(false);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    let cancelled = false;

    const onAuthFailure = () => {
      if (!cancelled) {
        setMapError(
          "Google rejected this site's API key. Enable billing and add https://ciaonest.com/* to allowed referrers in Google Cloud.",
        );
        setMapReady(false);
      }
    };

    if (typeof window !== "undefined") {
      window.gm_authFailure = onAuthFailure;
    }

    (async () => {
      try {
        const maps = await loadGoogleMaps(getGoogleMapsApiKey());
        if (cancelled || !containerRef.current) return;

        mapsRef.current = maps;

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
              center: ISLAMABAD_CENTER,
              zoom: DEFAULT_ZOOM,
              mapId,
              disableDefaultUI: true,
              zoomControl: true,
              zoomControlOptions: { position: maps.ControlPosition.RIGHT_BOTTOM },
              gestureHandling: "greedy",
              clickableIcons: false,
            });
            break;
          } catch (err) {
            lastErr = err;
            map = null;
          }
        }

        if (!map) throw lastErr ?? new Error("Could not create Google Map");

        mapRef.current = map;
        requestAnimationFrame(() => {
          if (!cancelled) {
            triggerMapResize(map);
            setMapReady(true);
          }
        });
        setMapError("");
        setOverlayDismissed(false);

        window.setTimeout(() => {
          if (cancelled || !containerRef.current) return;
          const devTile = containerRef.current.querySelector(
            '[style*="development"], [aria-label*="development"]',
          );
          if (devTile) {
            setMapError(
              "Google Maps is in development mode. Link billing on the Google Cloud project and allow ciaonest.com as a referrer.",
            );
          }
        }, 2500);
      } catch (err) {
        if (!cancelled) {
          setMapError(formatGoogleMapsError(err));
          setMapReady(false);
        }
      }
    })();

    return () => {
      cancelled = true;
      if (typeof window !== "undefined" && window.gm_authFailure === onAuthFailure) {
        window.gm_authFailure = undefined;
      }
      setMapReady(false);
      markersRef.current.forEach((marker) => {
        if (marker.map !== undefined) marker.map = null;
        marker.setMap?.(null);
      });
      markersRef.current.clear();
      mapRef.current = null;
      mapsRef.current = null;
    };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const map = mapRef.current;
    if (!container || !map || !mapReady) return undefined;

    const ro = new ResizeObserver(() => triggerMapResize(map));
    ro.observe(container);
    return () => ro.disconnect();
  }, [mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    const maps = mapsRef.current;
    if (!map || !maps) return;

    markersRef.current.forEach((marker) => {
      if (marker.map !== undefined) marker.map = null;
      marker.setMap?.(null);
    });
    markersRef.current.clear();

    properties.forEach((property) => {
      const active = property.id === selectedId || property.id === hoveredId;
      const position = { lat: property.lat, lng: property.lng };
      let marker;

      if (maps.AdvancedMarkerElement) {
        const content = createPricePinElement(property, active);
        content.addEventListener("click", (event) => {
          event.stopPropagation();
          onSelectRef.current(property.id);
        });
        marker = new maps.AdvancedMarkerElement({
          map,
          position,
          content,
          title: property.title || "Property",
          zIndex: active ? 1000 : 1,
        });
      } else if (typeof window !== "undefined" && window.google?.maps?.Marker) {
        marker = new window.google.maps.Marker({
          map,
          position,
          title: property.title || "Property",
          label: {
            text: `PKR ${formatPinPrice(property.rent)}`,
            className: "property-map-pin-fallback-label",
          },
        });
        marker.addListener("click", () => onSelectRef.current(property.id));
      }

      if (marker) markersRef.current.set(property.id, marker);
    });

    const focus = focusProperty(properties, selectedId, hoveredId);

    if (properties.length === 0) {
      map.setCenter(ISLAMABAD_CENTER);
      map.setZoom(DEFAULT_ZOOM);
    } else if (properties.length === 1 || boundsTooWide(properties)) {
      map.setCenter({ lat: focus.lat, lng: focus.lng });
      map.setZoom(FOCUS_ZOOM);
    } else {
      const bounds = new maps.LatLngBounds();
      properties.forEach((p) => bounds.extend({ lat: p.lat, lng: p.lng }));
      map.fitBounds(bounds, 56);
      requestAnimationFrame(() => {
        if ((map.getZoom() ?? FOCUS_ZOOM) > FOCUS_ZOOM) {
          map.setZoom(FOCUS_ZOOM);
        }
      });
    }
  }, [properties, selectedId, hoveredId]);

  useEffect(() => {
    if (!selectedId || !mapRef.current) return;
    const property = properties.find((p) => p.id === selectedId);
    if (!property) return;
    mapRef.current.panTo({ lat: property.lat, lng: property.lng });
    mapRef.current.setZoom(FOCUS_ZOOM);
  }, [selectedId, properties]);

  const showOverlay = Boolean(mapError) && !overlayDismissed;

  return (
    <div className="properties-map relative h-full w-full min-h-[220px]" aria-label="Property locations map">
      <div
        ref={containerRef}
        className={`h-full w-full ${showOverlay ? "pointer-events-none select-none" : ""}`}
        aria-hidden={showOverlay}
      />
      {showOverlay ? (
        <MapUnavailableOverlay
          message={mapError}
          onDismiss={() => setOverlayDismissed(true)}
        />
      ) : null}
    </div>
  );
}
