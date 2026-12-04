import { useCallback, useEffect, useRef, useState } from 'react';
import { Globe, Loader2, LocateFixed, Map as MapIcon, MapPin } from 'lucide-react';
import { cn } from '../../lib/utils';
import { getCityMapCenter } from '../../lib/cityMapCenters';
import { loadGoogleMaps, getGoogleMapsApiKey, getGoogleMapsMapId, formatGoogleMapsError, roundCoord, toCoord, triggerMapResize } from '../../lib/googleMaps';

const DEFAULT_ZOOM = 13;
const PIN_ZOOM = 17;

/** @typedef {'street' | 'satellite'} MapView */

/**
 * Interactive Google Map — click or drag pin to set latitude / longitude.
 *
 * @param {{
 *   latitude: number|string|null|undefined,
 *   longitude: number|string|null|undefined,
 *   city?: string,
 *   onLocationChange: (coords: { latitude: number, longitude: number }) => void,
 *   error?: string,
 * }} props
 */
export default function PropertyLocationPicker({
  latitude,
  longitude,
  city,
  onLocationChange,
  error,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const mapsRef = useRef(null);
  const onChangeRef = useRef(onLocationChange);
  onChangeRef.current = onLocationChange;

  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState('');
  const [mapLoading, setMapLoading] = useState(true);
  const [mapView, setMapView] = useState(/** @type {MapView} */ ('street'));
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState('');

  const lat = toCoord(latitude);
  const lng = toCoord(longitude);
  const hasPin = lat != null && lng != null;

  const apiKey = getGoogleMapsApiKey();
  const preferredMapId = getGoogleMapsMapId();

  const createPinElement = useCallback(() => {
    const wrap = document.createElement('div');
    wrap.className = 'listing-location-pin';
    wrap.innerHTML =
      '<span class="listing-location-pin__dot" aria-hidden="true"></span><span class="listing-location-pin__tail" aria-hidden="true"></span>';
    return wrap;
  }, []);

  const setMarkerAt = useCallback((maps, map, nextLat, nextLng, { pan = true } = {}) => {
    const position = { lat: nextLat, lng: nextLng };

    if (markerRef.current) {
      markerRef.current.position = position;
    } else {
      const marker = new maps.AdvancedMarkerElement({
        map,
        position,
        content: createPinElement(),
        gmpDraggable: true,
        title: 'Property location',
      });

      marker.addListener('dragend', () => {
        const pos = marker.position;
        const la = typeof pos.lat === 'function' ? pos.lat() : pos.lat;
        const lo = typeof pos.lng === 'function' ? pos.lng() : pos.lng;
        onChangeRef.current({
          latitude: roundCoord(la),
          longitude: roundCoord(lo),
        });
      });

      markerRef.current = marker;
    }

    if (pan) {
      map.panTo(position);
      map.setZoom(PIN_ZOOM);
    }
  }, [createPinElement]);

  const placePin = useCallback((latitudeValue, longitudeValue) => {
    const map = mapRef.current;
    const maps = mapsRef.current;
    if (!map || !maps) return;

    setMarkerAt(maps, map, latitudeValue, longitudeValue);
    onChangeRef.current({
      latitude: latitudeValue,
      longitude: longitudeValue,
    });
  }, [setMarkerAt]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    let cancelled = false;

    (async () => {
      setMapLoading(true);
      try {
        if (!apiKey) {
          throw new Error('Google Maps API key is missing');
        }

        const maps = await loadGoogleMaps(apiKey);
        if (cancelled || !containerRef.current) return;

        mapsRef.current = maps;
        const [centerLat, centerLng] = getCityMapCenter(city);
        const center = hasPin
          ? { lat, lng }
          : { lat: centerLat, lng: centerLng };

        const mapIdsToTry = preferredMapId === 'DEMO_MAP_ID'
          ? ['DEMO_MAP_ID']
          : ['DEMO_MAP_ID', preferredMapId];

        let map = null;
        let lastErr = null;
        for (const mapId of mapIdsToTry) {
          try {
            // Clear previous failed attempt content
            containerRef.current.innerHTML = '';
            map = new maps.Map(containerRef.current, {
              center,
              zoom: hasPin ? PIN_ZOOM : DEFAULT_ZOOM,
              mapId,
              mapTypeId: 'roadmap',
              disableDefaultUI: true,
              zoomControl: true,
              zoomControlOptions: maps.ControlPosition
                ? {
                    position:
                      maps.ControlPosition.RIGHT_BOTTOM
                      ?? maps.ControlPosition.INLINE_END_BLOCK_END
                      ?? maps.ControlPosition.BOTTOM_RIGHT,
                  }
                : undefined,
              gestureHandling: 'greedy',
              clickableIcons: false,
            });
            break;
          } catch (err) {
            lastErr = err;
            map = null;
          }
        }

        if (!map) throw lastErr ?? new Error('Could not create Google Map');

        map.addListener('click', (event) => {
          if (!event.latLng) return;
          setGeoError('');
          const nextLat = roundCoord(event.latLng.lat());
          const nextLng = roundCoord(event.latLng.lng());
          setMarkerAt(maps, map, nextLat, nextLng);
          onChangeRef.current({ latitude: nextLat, longitude: nextLng });
        });

        mapRef.current = map;

        if (hasPin) {
          setMarkerAt(maps, map, lat, lng, { pan: false });
        }

        // Ensure tiles paint after container has real dimensions
        requestAnimationFrame(() => {
          if (cancelled || !map) return;
          triggerMapResize(map);
          map.setCenter(center);
        });

        setMapReady(true);
        setMapError('');
      } catch (err) {
        if (!cancelled) {
          setMapError(formatGoogleMapsError(err));
          setMapReady(false);
        }
      } finally {
        if (!cancelled) setMapLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      setMapReady(false);
      if (markerRef.current) {
        markerRef.current.map = null;
        markerRef.current = null;
      }
      mapRef.current = null;
      mapsRef.current = null;
    };
    // Map instance is created once; pin/city updates are handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    map.setMapTypeId(mapView === 'satellite' ? 'hybrid' : 'roadmap');
  }, [mapView, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    const maps = mapsRef.current;
    if (!map || !maps || !mapReady) return;

    if (hasPin) {
      setMarkerAt(maps, map, lat, lng);
      return;
    }

    if (markerRef.current) {
      markerRef.current.map = null;
      markerRef.current = null;
    }

    const [centerLat, centerLng] = getCityMapCenter(city);
    map.panTo({ lat: centerLat, lng: centerLng });
    map.setZoom(DEFAULT_ZOOM);
  }, [city, lat, lng, hasPin, mapReady, setMarkerAt]);

  const handleCurrentLocation = () => {
    setGeoError('');

    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported in this browser.');
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        placePin(
          roundCoord(position.coords.latitude),
          roundCoord(position.coords.longitude),
        );
        setLocating(false);
      },
      (positionError) => {
        setLocating(false);
        if (positionError.code === positionError.PERMISSION_DENIED) {
          setGeoError('Location permission denied. Allow access or place the pin manually.');
        } else if (positionError.code === positionError.POSITION_UNAVAILABLE) {
          setGeoError('Could not determine your location. Try again or place the pin manually.');
        } else {
          setGeoError('Location request timed out. Try again or place the pin manually.');
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  };

  return (
    <div className="space-y-2">
      <div
        className={cn(
          'relative rounded-xl overflow-hidden border bg-[var(--muted)]/30',
          error ? 'border-destructive' : 'border-[var(--border)]',
        )}
      >
        <div
          ref={containerRef}
          className="listing-location-map h-[280px] sm:h-[320px] w-full z-0"
          aria-label="Property location map"
        />
        {mapLoading && !mapError ? (
          <div className="absolute inset-0 z-[2] flex items-center justify-center bg-[var(--muted)]/60 text-xs text-[var(--muted-foreground)]">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Loading map…
          </div>
        ) : null}
        {mapError ? (
          <div className="absolute inset-0 z-[3] flex items-center justify-center bg-[var(--muted)]/90 px-4 text-center text-xs text-destructive">
            {mapError}
          </div>
        ) : null}
        <div className="absolute bottom-3 left-3 z-[5] flex rounded-lg border border-[var(--border)] bg-[var(--card)]/95 p-0.5 shadow-sm">
          <button
            type="button"
            onClick={() => setMapView('street')}
            disabled={!mapReady}
            aria-pressed={mapView === 'street'}
            className={cn(
              'inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[10px] font-semibold transition-colors disabled:opacity-60',
              mapView === 'street'
                ? 'bg-theme-500 text-white'
                : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]',
            )}
          >
            <MapIcon className="w-3 h-3" />
            Map
          </button>
          <button
            type="button"
            onClick={() => setMapView('satellite')}
            disabled={!mapReady}
            aria-pressed={mapView === 'satellite'}
            className={cn(
              'inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[10px] font-semibold transition-colors disabled:opacity-60',
              mapView === 'satellite'
                ? 'bg-theme-500 text-white'
                : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]',
            )}
          >
            <Globe className="w-3 h-3" />
            Satellite
          </button>
        </div>
        <div className="absolute top-3 right-3 z-[5]">
          <button
            type="button"
            onClick={handleCurrentLocation}
            disabled={!mapReady || locating}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)]/95 text-[11px] font-semibold text-[var(--foreground)] shadow-sm hover:bg-[var(--card)] disabled:opacity-60"
            title="Use my current location"
          >
            {locating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <LocateFixed className="w-3.5 h-3.5 text-theme-500" />
            )}
            Current location
          </button>
        </div>
        {!hasPin && !mapError && (
          <div className="absolute inset-x-0 bottom-3 flex justify-center pointer-events-none z-[5]">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--card)]/95 border border-[var(--border)] text-[10px] font-semibold text-[var(--muted-foreground)] shadow-sm">
              <MapPin className="w-3 h-3 text-theme-500" />
              Pick an address above, use current location, or click the map
            </span>
          </div>
        )}
      </div>
      {geoError ? (
        <p className="text-[10px] text-destructive">{geoError}</p>
      ) : null}
      {hasPin ? (
        <p className="text-[10px] text-[var(--muted-foreground)] font-mono">
          {lat.toFixed(6)}, {lng.toFixed(6)}
        </p>
      ) : null}
    </div>
  );
}
