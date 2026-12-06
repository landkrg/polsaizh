import React, { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import { POINT_KIND_LABELS } from '../data/fractions';
import type { RecyclingPoint } from '../types/eco';
import { getPointOpenStatus, IZHEVSK_CENTER, type RouteStop } from '../utils/geoAndSchedule';

interface IzhevskMapLibreMapProps {
  points: RecyclingPoint[];
  selectedPointId: string | null;
  onSelectPoint: (point: RecyclingPoint) => void;
  theme: 'light' | 'dark';
  viewportTarget: { center: [number, number]; zoom: number; nonce: number } | null;
  userLocation: [number, number] | null;
  routeStops: RouteStop[] | null;
}

const LIGHT_STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';
const DARK_STYLE_URL = 'https://tiles.openfreemap.org/styles/dark';

const IZHEVSK_MAX_BOUNDS: [[number, number], [number, number]] = [
  [53.015, 56.735],
  [53.445, 56.965],
];

function buildOsmFallbackStyle(): maplibregl.StyleSpecification {
  return {
    version: 8,
    sources: {
      osm: {
        type: 'raster',
        tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
        tileSize: 256,
        attribution: '&copy; OpenStreetMap contributors · Ижевск',
      },
    },
    layers: [
      {
        id: 'osm-tiles',
        type: 'raster',
        source: 'osm',
        paint: {},
      },
    ],
  };
}

function buildPinElement(
  point: RecyclingPoint,
  isSelected: boolean,
  routeIndex: number | null
): HTMLDivElement {
  const kindMeta = POINT_KIND_LABELS[point.kind];
  const color = kindMeta?.color ?? '#147A4F';
  const size = isSelected ? 40 : routeIndex !== null ? 36 : 30;

  // Outer wrapper belongs solely to MapLibre's transform positioning
  const wrapper = document.createElement('div');
  wrapper.style.width = `${size}px`;
  wrapper.style.height = `${size}px`;
  wrapper.style.display = 'flex';
  wrapper.style.alignItems = 'center';
  wrapper.style.justifyContent = 'center';
  if (isSelected) {
    wrapper.style.zIndex = '50';
  }

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.title = `${point.title} — ${point.address}`;
  btn.style.width = '100%';
  btn.style.height = '100%';
  btn.style.borderRadius = '9999px';
  btn.style.backgroundColor = color;
  btn.style.border = isSelected ? '3px solid #ffffff' : '2.5px solid #ffffff';
  btn.style.display = 'flex';
  btn.style.alignItems = 'center';
  btn.style.justifyContent = 'center';
  btn.style.cursor = 'pointer';
  btn.style.transition = 'transform 160ms cubic-bezier(0.16,1,0.3,1), box-shadow 160ms ease';
  btn.style.boxShadow = isSelected
    ? `0 0 0 6px ${color}38, 0 10px 24px rgba(0,0,0,0.28)`
    : '0 4px 12px rgba(0,0,0,0.22)';
  if (isSelected) {
    btn.style.transform = 'scale(1.1)';
  }

  wrapper.addEventListener('mouseenter', () => {
    wrapper.style.zIndex = '60';
    if (!isSelected) btn.style.transform = 'scale(1.16) translateY(-2px)';
  });
  wrapper.addEventListener('mouseleave', () => {
    wrapper.style.zIndex = isSelected ? '50' : '';
    if (!isSelected) btn.style.transform = 'scale(1)';
  });

  if (routeIndex !== null) {
    btn.innerHTML = `<span style="font-weight:800;font-size:12px;color:#fff;font-family:Manrope,sans-serif;">${routeIndex + 1}</span>`;
  } else if (point.kind === 'ecodom') {
    btn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 10v10h14V10"/></svg>`;
  } else if (point.kind === 'fandomat') {
    btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="3" width="12" height="18" rx="2"/><path d="M10 8h4"/><path d="M10 13h4"/></svg>`;
  } else if (point.kind === 'charity') {
    btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`;
  } else {
    btn.innerHTML = `<span style="width:9px;height:9px;border-radius:9999px;background:#fff;display:block;"></span>`;
  }

  wrapper.appendChild(btn);
  return wrapper;
}

export const IzhevskMapLibreMap: React.FC<IzhevskMapLibreMapProps> = ({
  points,
  selectedPointId,
  onSelectPoint,
  theme,
  viewportTarget,
  userLocation,
  routeStops,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const userMarkerRef = useRef<maplibregl.Marker | null>(null);
  const popupRef = useRef<maplibregl.Popup | null>(null);
  const [usingFallback, setUsingFallback] = useState(false);
  const usingFallbackRef = useRef(false);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);

  const syncRouteLayer = (
    map: maplibregl.Map,
    stops: RouteStop[] | null,
    origin: [number, number] | null
  ) => {
    const coords: [number, number][] = [];
    if (origin) coords.push([origin[1], origin[0]]);
    stops?.forEach((s) => coords.push([s.point.lon, s.point.lat]));

    const geojson: GeoJSON.FeatureCollection = {
      type: 'FeatureCollection',
      features:
        coords.length >= 2
          ? [
              {
                type: 'Feature',
                properties: {},
                geometry: { type: 'LineString', coordinates: coords },
              },
            ]
          : [],
    };

    const existingSource = map.getSource('eco-route') as maplibregl.GeoJSONSource | undefined;
    if (existingSource) {
      existingSource.setData(geojson);
    } else if (map.isStyleLoaded()) {
      map.addSource('eco-route', { type: 'geojson', data: geojson });
      map.addLayer({
        id: 'eco-route-line',
        type: 'line',
        source: 'eco-route',
        paint: {
          'line-color': '#10B981',
          'line-width': 4,
          'line-dasharray': [2, 1.5],
        },
      });
    }
  };

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
        container: containerRef.current,
        style: theme === 'dark' ? DARK_STYLE_URL : LIGHT_STYLE_URL,
        center: [IZHEVSK_CENTER[1], IZHEVSK_CENTER[0]],
        zoom: 11.8,
        minZoom: 10.6,
        maxZoom: 18,
        maxBounds: IZHEVSK_MAX_BOUNDS,
        attributionControl: false,
        canvasContextAttributes: { preserveDrawingBuffer: true },
      });
    } catch (err) {
      setMapError(err instanceof Error ? err.message : 'WebGL error');
      return;
    }

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');
    map.addControl(
      new maplibregl.AttributionControl({
        compact: true,
        customAttribution: 'г. Ижевск · OpenFreeMap / OSM',
      }),
      'bottom-left'
    );

    map.on('load', () => {
      setMapReady(true);
    });

    map.on('style.load', () => {
      setMapReady(true);
      syncRouteLayer(map, routeStops, userLocation);
    });

    map.on('error', (ev) => {
      if (mapRef.current !== map) return;
      const msg = String(ev?.error?.message ?? '');
      if (msg.toLowerCase().includes('abort')) return;
      if (!usingFallbackRef.current) {
        usingFallbackRef.current = true;
        setUsingFallback(true);
        map.setStyle(buildOsmFallbackStyle());
      }
    });

    mapRef.current = map;

    const ro = new ResizeObserver(() => {
      map.resize();
    });
    ro.observe(containerRef.current);

    return () => {
      ro.disconnect();
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      userMarkerRef.current?.remove();
      popupRef.current?.remove();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (usingFallbackRef.current) {
      map.setStyle(buildOsmFallbackStyle());
    } else {
      map.setStyle(theme === 'dark' ? DARK_STYLE_URL : LIGHT_STYLE_URL);
    }
  }, [theme]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !viewportTarget) return;
    map.flyTo({
      center: [viewportTarget.center[1], viewportTarget.center[0]],
      zoom: viewportTarget.zoom,
      duration: 650,
    });
  }, [viewportTarget]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    const routeIndexById = new Map<string, number>();
    routeStops?.forEach((stop, idx) => routeIndexById.set(stop.point.id, idx));

    points.forEach((pt) => {
      const isSelected = pt.id === selectedPointId;
      const routeIdx = routeIndexById.has(pt.id) ? (routeIndexById.get(pt.id) ?? null) : null;
      const el = buildPinElement(pt, isSelected, routeIdx);

      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        onSelectPoint(pt);
        map.easeTo({ center: [pt.lon, pt.lat], duration: 400 });

        const st = getPointOpenStatus(pt);
        popupRef.current?.remove();
        popupRef.current = new maplibregl.Popup({ offset: 20, closeButton: false })
          .setLngLat([pt.lon, pt.lat])
          .setHTML(
            `<div style="font-weight:800;font-size:12px;margin-bottom:2px;">${pt.title}</div>
             <div style="font-size:11px;opacity:0.75;margin-bottom:6px;">${pt.address}</div>
             <span style="display:inline-block;padding:2px 8px;border-radius:999px;font-size:10px;font-weight:700;background:${
               st.state === 'open' || st.state === 'allday' ? '#D1FAE5' : '#F1F5F9'
             };color:#111C17;">${st.label}</span>`
          )
          .addTo(map);
      });

      const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat([pt.lon, pt.lat])
        .addTo(map);

      if (isSelected) {
        el.style.zIndex = '50';
      }

      markersRef.current.push(marker);
    });
  }, [points, selectedPointId, routeStops, onSelectPoint]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    userMarkerRef.current?.remove();
    userMarkerRef.current = null;
    if (!userLocation) return;

    const el = document.createElement('div');
    el.style.width = '18px';
    el.style.height = '18px';
    el.style.borderRadius = '9999px';
    el.style.backgroundColor = '#2563eb';
    el.style.border = '3px solid #ffffff';
    el.style.boxShadow = '0 0 0 6px rgba(37,99,235,0.28)';

    userMarkerRef.current = new maplibregl.Marker({ element: el, anchor: 'center' })
      .setLngLat([userLocation[1], userLocation[0]])
      .addTo(map);
  }, [userLocation]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    if (map.isStyleLoaded()) {
      syncRouteLayer(map, routeStops, userLocation);
    }
  }, [routeStops, userLocation, mapReady]);

  return (
    <div
      className={`eco-surface relative h-full w-full overflow-hidden rounded-[22px] bg-[#E8ECE9] sm:rounded-[24px] dark:bg-[#111916] ${
        usingFallback && theme === 'dark' ? 'osm-dark-fallback' : ''
      }`}
    >
      <div ref={containerRef} className="h-full w-full min-h-[340px] sm:min-h-[420px]" />
      {mapError && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/60 p-4 text-center text-xs font-bold text-white">
          Ошибка карты: {mapError}
        </div>
      )}

      {/* Glass city pill */}
      <div className="pointer-events-none absolute left-3 top-3 z-10 flex items-center gap-2 rounded-full border border-black/[0.08] bg-white/88 px-3 py-1 text-[11px] font-bold text-[#111C17] shadow-sm backdrop-blur-md sm:left-3.5 sm:top-3.5 sm:px-3.5 sm:py-1.5 sm:text-xs dark:border-white/[0.1] dark:bg-[#121A16]/88 dark:text-[#ECF2EE]">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
        </span>
        <span>Карта Ижевска</span>
      </div>

      {/* Glass legend */}
      <div className="pointer-events-none absolute right-3.5 top-3.5 z-10 hidden flex-wrap gap-x-3.5 gap-y-1 rounded-2xl border border-black/[0.08] bg-white/88 px-3.5 py-2 text-[11px] font-semibold text-[#33443B] shadow-sm backdrop-blur-md dark:border-white/[0.1] dark:bg-[#121A16]/88 dark:text-[#CBD5CF] xl:flex">
        {Object.entries(POINT_KIND_LABELS).map(([kind, meta]) => (
          <span key={kind} className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: meta.color }}
            />
            <span>{meta.badge}</span>
          </span>
        ))}
      </div>
    </div>
  );
};
