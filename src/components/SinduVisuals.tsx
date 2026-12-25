import { useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { ROUTE_LOCATIONS } from '../data/sinduData';
import { ActiveSinduRide, Language, RouteLocation } from '../types/sindu';

export function SinduLogoMark({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="#FFF7ED" />
      <path d="M8 29 C10 15, 22 7, 34 11 C25 13, 18 19, 15 29 Z" fill="#F97316" />
      <path d="M11 31 L19 16 L24 23 L27 19 L33 31 Z" fill="#0F2744" />
      <path d="M16.5 20.5 L19 16 L21.5 19.5 L19 18.5 Z" fill="#FFFFFF" />
    </svg>
  );
}

export function SinduProductVisual({
  type,
}: {
  type: 'headphones' | 'shoes' | 'backpack' | 'watch' | 'kettle' | 'jacket';
}) {
  return (
    <div className="w-full h-full bg-slate-100 flex items-center justify-center p-6">
      <svg viewBox="0 0 120 90" className="w-full h-full max-w-[160px]" aria-hidden="true">
        {type === 'headphones' && (
          <>
            <path d="M34 52 C34 28 86 28 86 52" fill="none" stroke="#0F2744" strokeWidth="6" strokeLinecap="round" />
            <rect x="26" y="46" width="14" height="24" rx="6" fill="#1E293B" />
            <rect x="80" y="46" width="14" height="24" rx="6" fill="#1E293B" />
            <circle cx="33" cy="58" r="3" fill="#F97316" />
            <circle cx="87" cy="58" r="3" fill="#F97316" />
          </>
        )}
        {type === 'shoes' && (
          <>
            <path d="M22 62 L98 62 L94 50 L66 44 L50 28 L34 36 L26 52 Z" fill="#0F2744" />
            <rect x="22" y="60" width="76" height="7" rx="3" fill="#F97316" />
            <line x1="54" y1="38" x2="64" y2="42" stroke="#FFFFFF" strokeWidth="2" />
            <line x1="50" y1="44" x2="60" y2="48" stroke="#FFFFFF" strokeWidth="2" />
          </>
        )}
        {type === 'backpack' && (
          <>
            <path d="M46 24 C46 16 74 16 74 24" fill="none" stroke="#0F2744" strokeWidth="4" />
            <rect x="36" y="24" width="48" height="50" rx="12" fill="#0F2744" />
            <rect x="42" y="44" width="36" height="22" rx="6" fill="#1E3A5F" stroke="#F97316" strokeWidth="1.5" />
            <line x1="48" y1="35" x2="72" y2="35" stroke="#F97316" strokeWidth="2.5" strokeLinecap="round" />
          </>
        )}
        {type === 'watch' && (
          <>
            <rect x="50" y="14" width="20" height="62" rx="4" fill="#334155" />
            <circle cx="60" cy="45" r="18" fill="#0F2744" stroke="#F97316" strokeWidth="2.5" />
            <line x1="60" y1="45" x2="60" y2="34" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
            <line x1="60" y1="45" x2="68" y2="49" stroke="#F97316" strokeWidth="2" strokeLinecap="round" />
          </>
        )}
        {(type === 'kettle' || type === 'jacket') && (
          <>
            <path d="M42 28 L76 28 L80 68 L38 68 Z" fill="#CBD5E1" stroke="#0F2744" strokeWidth="2" />
            <path d="M77 36 C90 36 90 58 79 58" fill="none" stroke="#0F2744" strokeWidth="3.5" />
            <rect x="46" y="22" width="26" height="6" rx="2" fill="#F97316" />
          </>
        )}
      </svg>
    </div>
  );
}

export function SinduSchematicVisual({
  type,
}: {
  type: 'house' | 'land' | 'vehicle' | 'equipment' | 'resort' | 'homestay' | 'lodge';
}) {
  return (
    <div className="w-full h-full bg-slate-100 flex items-center justify-center p-6">
      <svg viewBox="0 0 140 90" className="w-full h-full max-w-[200px]" aria-hidden="true">
        {type === 'land' ? (
          <>
            <rect x="18" y="16" width="104" height="58" fill="#ECFDF5" stroke="#059669" strokeWidth="2" strokeDasharray="5 3" />
            <text x="70" y="48" textAnchor="middle" className="fill-emerald-800 text-[8px] font-mono font-semibold">
              6 AANA · IRRIGATED PLOT
            </text>
          </>
        ) : type === 'vehicle' || type === 'equipment' ? (
          <>
            <rect x="26" y="32" width="62" height="28" rx="4" fill="#0F2744" />
            <path d="M88 38 L108 38 L114 52 L114 60 L88 60 Z" fill="#F97316" />
            <circle cx="44" cy="63" r="9" fill="#1E293B" stroke="#FFFFFF" strokeWidth="2" />
            <circle cx="100" cy="63" r="9" fill="#1E293B" stroke="#FFFFFF" strokeWidth="2" />
          </>
        ) : (
          <>
            <polygon points="70,14 24,44 116,44" fill="#0F2744" />
            <rect x="32" y="44" width="76" height="34" fill="#FFFFFF" stroke="#0F2744" strokeWidth="2" />
            <rect x="60" y="54" width="20" height="24" fill="#F97316" />
            <rect x="40" y="52" width="12" height="12" fill="#BAE6FD" />
            <rect x="88" y="52" width="12" height="12" fill="#BAE6FD" />
          </>
        )}
      </svg>
    </div>
  );
}

interface RouteOverlayProps {
  originQuery: string;
  destinationQuery: string;
  onMetrics: (metrics: { distanceKm: number; etaMinutes: number }) => void;
  onRouteError: (msg: string) => void;
}

interface MapPolylineLike {
  setOptions: (opts: { strokeColor: string; strokeWeight: number; strokeOpacity: number }) => void;
  setMap: (map: unknown) => void;
}

interface MapMarkerLike {
  map: unknown;
}

interface RouteLike {
  createPolylines: () => MapPolylineLike[];
  createWaypointAdvancedMarkers: () => Promise<MapMarkerLike[]>;
  path?: unknown[];
  distanceMeters?: number;
  durationMillis?: number;
}

function LiveRoutesOverlay({
  originQuery,
  destinationQuery,
  onMetrics,
  onRouteError,
}: RouteOverlayProps) {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');
  const coreLib = useMapsLibrary('core');

  const polylinesRef = useRef<MapPolylineLike[]>([]);
  const markersRef = useRef<MapMarkerLike[]>([]);
  const inFlightRef = useRef<{ key: string; promise: Promise<void> } | null>(null);
  const lastKeyRef = useRef<string>('');
  const onMetricsRef = useRef(onMetrics);
  const onRouteErrorRef = useRef(onRouteError);
  onMetricsRef.current = onMetrics;
  onRouteErrorRef.current = onRouteError;

  useEffect(() => {
    if (!map || !routesLib || !coreLib) return;
    if (!originQuery || !destinationQuery || originQuery === destinationQuery) return;

    const requestKey = `${originQuery}|${destinationQuery}`;
    if (lastKeyRef.current === requestKey) return;
    if (inFlightRef.current?.key === requestKey) return;

    let cancelled = false;

    const clearOverlays = () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      markersRef.current.forEach((m) => {
        m.map = null;
      });
      markersRef.current = [];
    };

    const run = async () => {
      try {
        const RouteClass = (routesLib as unknown as {
          Route?: {
            computeRoutes?: (req: {
              origin: string;
              destination: string;
              travelMode: string;
              fields: string[];
            }) => Promise<{ routes?: RouteLike[] }>;
          };
        }).Route;

        if (!RouteClass || typeof RouteClass.computeRoutes !== 'function') {
          onRouteErrorRef.current('Route preview unavailable. Showing corridor map.');
          lastKeyRef.current = requestKey;
          return;
        }

        const response = await RouteClass.computeRoutes({
          origin: originQuery,
          destination: destinationQuery,
          travelMode: 'DRIVING',
          fields: ['path', 'distanceMeters', 'durationMillis'],
        });

        if (cancelled) return;
        const route = response?.routes?.[0];
        if (!route) {
          onRouteErrorRef.current('No driving route found between these hubs.');
          lastKeyRef.current = requestKey;
          return;
        }

        clearOverlays();
        const createdPolylines = route.createPolylines();
        createdPolylines.forEach((polyline: MapPolylineLike) => {
          polyline.setOptions({ strokeColor: '#EA580C', strokeWeight: 5, strokeOpacity: 0.9 });
          polyline.setMap(map);
        });
        polylinesRef.current = createdPolylines;

        const createdMarkers = await route.createWaypointAdvancedMarkers();
        if (!cancelled) {
          createdMarkers.forEach((marker: MapMarkerLike) => {
            marker.map = map;
          });
          markersRef.current = createdMarkers;
        }

        const BoundsCtor = (coreLib as unknown as {
          LatLngBounds?: new () => { extend: (pt: unknown) => void };
        }).LatLngBounds;
        if (route.path && route.path.length > 0 && BoundsCtor) {
          const bounds = new BoundsCtor();
          route.path.forEach((pt: unknown) => bounds.extend(pt));
          map.fitBounds(bounds as unknown as Parameters<typeof map.fitBounds>[0], {
            top: 48,
            right: 48,
            bottom: 48,
            left: 48,
          });
        }

        const km =
          typeof route.distanceMeters === 'number'
            ? Math.round((route.distanceMeters / 1000) * 10) / 10
            : 0;
        const mins =
          typeof route.durationMillis === 'number'
            ? Math.max(5, Math.round(route.durationMillis / 60000))
            : 0;
        if (km > 0) {
          onMetricsRef.current({ distanceKm: km, etaMinutes: mins });
        }
        onRouteErrorRef.current('');
        lastKeyRef.current = requestKey;
      } catch (err) {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : String(err);
        if (
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.includes('429') ||
          msg.includes('OVER_QUERY_LIMIT')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        onRouteErrorRef.current('Live routing temporarily unavailable; showing corridor estimate.');
        lastKeyRef.current = requestKey;
      } finally {
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
      }
    };

    const promise = run();
    inFlightRef.current = { key: requestKey, promise };

    return () => {
      cancelled = true;
      clearOverlays();
    };
  }, [map, routesLib, coreLib, originQuery, destinationQuery]);

  return null;
}

interface SinduRouteMapProps {
  pickup: RouteLocation;
  dropoff: RouteLocation;
  activeRide: ActiveSinduRide | null;
  distanceKm: number;
  etaMinutes: number;
  lang: Language;
  onSelectLocation: (loc: RouteLocation) => void;
  onLiveMetrics?: (metrics: { distanceKm: number; etaMinutes: number }) => void;
}

export function SinduRouteMap({
  pickup,
  dropoff,
  activeRide,
  distanceKm,
  etaMinutes,
  lang,
  onSelectLocation,
  onLiveMetrics,
}: SinduRouteMapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const [mapMode, setMapMode] = useState<'google' | 'corridor'>(apiKey ? 'google' : 'corridor');
  const [routeNotice, setRouteNotice] = useState('');

  const midX = (pickup.x + dropoff.x) / 2;
  const midY = (pickup.y + dropoff.y) / 2 - 7;
  const pathD = `M ${pickup.x} ${pickup.y} Q ${midX} ${midY} ${dropoff.x} ${dropoff.y}`;

  return (
    <div className="h-full flex flex-col justify-between rounded-2xl border border-slate-200 bg-white overflow-hidden">
      {/* Header Bar */}
      <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500">
            {lang === 'ne' ? 'अरनिको र हेलम्बु लाइभ मार्ग' : 'Araniko & Helambu Live Route'}
          </p>
          <p className="text-sm font-bold text-slate-900 truncate">
            {lang === 'ne'
              ? `${pickup.nepaliName} → ${dropoff.nepaliName}`
              : `${pickup.name} → ${dropoff.name}`}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {apiKey && (
            <div className="flex items-center p-0.5 bg-slate-100 rounded-lg text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setMapMode('google')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  mapMode === 'google' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                Google Map
              </button>
              <button
                type="button"
                onClick={() => setMapMode('corridor')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  mapMode === 'corridor' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                Hubs
              </button>
            </div>
          )}

          <div className="text-right">
            <p className="text-[10px] text-slate-500">Distance</p>
            <p className="text-xs font-bold font-mono tabular-nums text-slate-900">
              {distanceKm.toFixed(1)} km
            </p>
          </div>
          <div className="h-6 w-px bg-slate-200" aria-hidden="true" />
          <div className="text-right">
            <p className="text-[10px] text-slate-500">Est. ETA</p>
            <p className="text-xs font-bold font-mono tabular-nums text-orange-600">
              {etaMinutes} min
            </p>
          </div>
        </div>
      </div>

      {/* Map Viewport */}
      {apiKey && mapMode === 'google' ? (
        <div className="relative w-full h-[360px] bg-slate-100">
          <APIProvider apiKey={apiKey} language={lang} region="NP">
            <GoogleMap
              mapId="DEMO_MAP_ID"
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              defaultCenter={{ lat: 27.76, lng: 85.56 }}
              defaultZoom={10}
              gestureHandling="greedy"
              style={{ width: '100%', height: '100%' }}
            >
              <LiveRoutesOverlay
                originQuery={pickup.query}
                destinationQuery={dropoff.query}
                onMetrics={(m) => onLiveMetrics?.(m)}
                onRouteError={(msg) => setRouteNotice(msg)}
              />
            </GoogleMap>
          </APIProvider>
          {routeNotice && (
            <div className="absolute bottom-3 left-3 right-3 px-3 py-2 rounded-lg bg-white/95 border border-slate-200 text-xs text-slate-700 shadow-sm">
              {routeNotice}
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 bg-[#F4F7FB] p-4 min-h-[320px]">
          <svg
            viewBox="0 0 100 88"
            className="w-full h-full max-h-[320px] select-none"
            role="img"
            aria-label="Sindhupalchok to Kathmandu route map"
          >
            <defs>
              <pattern id="sinduGrid" width="10" height="10" patternUnits="userSpaceOnUse">
                <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#E2E8F0" strokeWidth="0.35" />
              </pattern>
            </defs>
            <rect width="100" height="88" fill="url(#sinduGrid)" rx="3" />
            <path d="M 52 6 Q 55 24 64 46 T 78 82" fill="none" stroke="#BFDBFE" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M 88 8 Q 76 28 64 46" fill="none" stroke="#BFDBFE" strokeWidth="1.3" strokeLinecap="round" />
            <path d="M 8 16 L 18 8 L 28 16 L 38 9 L 48 16" fill="none" stroke="#CBD5E1" strokeWidth="0.8" />
            <path
              d={pathD}
              fill="none"
              stroke="#EA580C"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeDasharray={activeRide ? 'none' : '2.4 1.6'}
            />
            {activeRide && activeRide.status !== 'completed' && (
              <circle
                cx={activeRide.status === 'arriving' ? pickup.x : midX}
                cy={activeRide.status === 'arriving' ? pickup.y : midY}
                r="2.8"
                fill="#0F2744"
                stroke="#FFFFFF"
                strokeWidth="0.9"
              />
            )}
            {ROUTE_LOCATIONS.map((loc) => {
              const isPickup = loc.id === pickup.id;
              const isDrop = loc.id === dropoff.id;
              const active = isPickup || isDrop;
              return (
                <g
                  key={loc.id}
                  onClick={() => onSelectLocation(loc)}
                  className="cursor-pointer group"
                >
                  <circle
                    cx={loc.x}
                    cy={loc.y}
                    r={active ? 3.1 : 1.8}
                    fill={isPickup ? '#16A34A' : isDrop ? '#EA580C' : '#0F2744'}
                    stroke="#FFFFFF"
                    strokeWidth={active ? 1 : 0.6}
                  />
                  <text
                    x={loc.x}
                    y={loc.y + (active ? 6.1 : 4.6)}
                    textAnchor="middle"
                    className={`text-[2.7px] ${
                      active
                        ? 'fill-slate-900 font-bold'
                        : 'fill-slate-600 group-hover:fill-slate-900 font-medium'
                    }`}
                  >
                    {lang === 'ne' ? loc.nepaliName : loc.name.split(' ')[0]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}

      {/* Quick Corridor Pin Selector Footer */}
      <div className="px-4 py-3 border-t border-slate-200 flex flex-wrap items-center gap-1.5 bg-slate-50/70">
        {ROUTE_LOCATIONS.map((loc) => {
          const isDrop = loc.id === dropoff.id;
          const isPick = loc.id === pickup.id;
          return (
            <button
              key={loc.id}
              type="button"
              onClick={() => onSelectLocation(loc)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors whitespace-nowrap ${
                isPick
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  : isDrop
                    ? 'border-orange-300 bg-orange-50 text-orange-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
              }`}
            >
              {lang === 'ne' ? loc.nepaliName : loc.name.split(' ')[0]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
