import React, { useMemo, useRef, useState } from 'react';
import { Maximize2, Minimize2, Minus, Plus, RotateCcw } from 'lucide-react';
import {
  AlertLevel,
  CommuneData,
  Language,
  MapLayerVisibility,
  PendingValidationItem,
  ThermalTower,
} from '../types/vida';

interface CommuneMapProps {
  commune: CommuneData;
  towers: ThermalTower[];
  alertLevel: AlertLevel;
  fireSpreadFactor: number;
  layers: MapLayerVisibility;
  onToggleLayer: (key: keyof MapLayerVisibility) => void;
  language: Language;
  activeStepIndex?: number;
  pendingItems?: PendingValidationItem[];
  compact?: boolean;
  onFullscreenToggle?: () => void;
  isFullscreen?: boolean;
}

export const CommuneMap: React.FC<CommuneMapProps> = ({
  commune,
  towers,
  alertLevel,
  fireSpreadFactor,
  layers,
  onToggleLayer,
  language,
  activeStepIndex = 0,
  pendingItems = [],
  compact = false,
  onFullscreenToggle,
  isFullscreen = false,
}) => {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    setDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging || !dragStart.current) return;
    const dx = (e.clientX - dragStart.current.x) / zoom;
    const dy = (e.clientY - dragStart.current.y) / zoom;
    setPan({
      x: Math.max(-140, Math.min(140, dragStart.current.panX + dx)),
      y: Math.max(-140, Math.min(140, dragStart.current.panY + dy)),
    });
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    setDragging(false);
    dragStart.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const routePolyline = useMemo(
    () => commune.escapeRoute.map((p) => `${p.x},${p.y}`).join(' '),
    [commune.escapeRoute]
  );

  // User position advances along escapeSteps when activeStepIndex > 0
  const currentUserPos = useMemo(() => {
    if (activeStepIndex <= 0) return commune.userPosition;
    const idx = Math.min(activeStepIndex, commune.escapeRoute.length - 1);
    return commune.escapeRoute[idx];
  }, [activeStepIndex, commune.escapeRoute, commune.userPosition]);

  // Dynamic anchor offset to prevent text collision in zoomed-out view
  const labelScale = Math.max(0.72, Math.min(1.05, 1 / Math.sqrt(zoom)));

  const fireRadiusBase = alertLevel === 0 ? 0 : alertLevel === 1 ? 20 : alertLevel === 2 ? 32 : 46;
  const fireRadius = fireRadiusBase * fireSpreadFactor;

  const communePending = pendingItems.filter(
    (item) => item.commune === commune.key && item.status === 'pending'
  );

  return (
    <div className="flex flex-col gap-2.5 w-full">
      <div
        className={`relative w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F1F5F2] dark:bg-[#0D1712] select-none ${
          isFullscreen ? 'h-[68vh]' : compact ? 'h-[310px]' : 'h-[380px] lg:h-[430px]'
        }`}
      >
        <svg
          viewBox="0 0 400 480"
          className={`w-full h-full touch-none ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          role="img"
          aria-label={`Mapa vectorial de ${commune.name}`}
        >
          <defs>
            <radialGradient id={`fire-grad-${commune.key}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#EF4444" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#DC2626" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#F97316" stopOpacity="0.12" />
            </radialGradient>
            <pattern id={`grid-${commune.key}`} width="40" height="40" patternUnits="userSpaceOnUse">
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="currentColor"
                className="text-slate-300/40 dark:text-slate-700/30"
                strokeWidth="0.6"
              />
            </pattern>
          </defs>

          <g
            transform={`translate(${200 + pan.x * zoom}, ${240 + pan.y * zoom}) scale(${zoom}) translate(-200, -240)`}
          >
            {/* Base grid */}
            <rect x="0" y="0" width="400" height="480" fill={`url(#grid-${commune.key})`} />

            {/* Forest / Wildland Urban Interface areas */}
            {commune.forestPaths.map((d, i) => (
              <path
                key={i}
                d={d}
                className="fill-[#D7E8DC] dark:fill-[#162C21] stroke-[#B7D4C0] dark:stroke-[#1E3B2C]"
                strokeWidth="1"
              />
            ))}

            {/* Water feature */}
            <path
              d={commune.waterPath}
              className="fill-[#C5E0F3] dark:fill-[#0F2A3E] stroke-[#9EC7E3] dark:stroke-[#1B425E]"
              strokeWidth="1.2"
            />
            <text
              x="24"
              y="32"
              className="fill-sky-900/75 dark:fill-sky-200/75 font-medium"
              fontSize={9 * labelScale}
            >
              {commune.waterLabel[language]}
            </text>

            {/* Road network */}
            {commune.roads.map((d, i) => (
              <path
                key={i}
                d={d}
                fill="none"
                className="stroke-white dark:stroke-slate-700"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            ))}

            {/* Safe zones */}
            {commune.safeZones.map((sz) => (
              <g key={sz.id} transform={`translate(${sz.x}, ${sz.y})`}>
                <rect
                  x="-7"
                  y="-7"
                  width="14"
                  height="14"
                  rx="3"
                  className="fill-emerald-600 stroke-white dark:stroke-slate-900"
                  strokeWidth="1.5"
                />
                <text
                  x="0"
                  y="3"
                  textAnchor="middle"
                  className="fill-white font-bold"
                  fontSize="8"
                >
                  S
                </text>
                <text
                  x="11"
                  y="3"
                  className="fill-emerald-900 dark:fill-emerald-300 font-semibold"
                  fontSize={8.5 * labelScale}
                >
                  {sz.label.split('·')[0].trim()}
                </text>
              </g>
            ))}

            {/* Isolated Fire Layer */}
            {alertLevel > 0 && (
              <g transform={`translate(${commune.fireCenter.x}, ${commune.fireCenter.y})`}>
                <circle
                  r={fireRadius * 1.45}
                  fill={`url(#fire-grad-${commune.key})`}
                  className="transition-all duration-700"
                />
                <circle
                  r={fireRadius * 0.72}
                  className="fill-red-600/80 stroke-amber-300"
                  strokeWidth="1.2"
                />
                <text
                  y="-2"
                  textAnchor="middle"
                  className="fill-white font-bold"
                  fontSize={8.5 * labelScale}
                >
                  {language === 'es' ? `Nivel ${alertLevel}` : `Level ${alertLevel}`}
                </text>
                <text
                  y="9"
                  textAnchor="middle"
                  className="fill-amber-100 font-mono"
                  fontSize={7 * labelScale}
                >
                  {Math.round(fireRadius * 12)} m
                </text>
              </g>
            )}

            {/* Escape Route Layer */}
            {layers.route && (
              <g>
                <polyline
                  points={routePolyline}
                  fill="none"
                  className="stroke-emerald-600 dark:stroke-emerald-400"
                  strokeWidth="3.5"
                  strokeDasharray="6 4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {commune.escapeRoute.slice(1).map((pt, i) => (
                  <circle
                    key={i}
                    cx={pt.x}
                    cy={pt.y}
                    r="3.2"
                    className={
                      i < activeStepIndex
                        ? 'fill-emerald-700 stroke-white'
                        : 'fill-white stroke-emerald-600'
                    }
                    strokeWidth="1.5"
                  />
                ))}
              </g>
            )}

            {/* Houses at Risk Layer */}
            {layers.houses &&
              commune.houses.map((h) => (
                <g key={h.id} transform={`translate(${h.x}, ${h.y})`}>
                  <path
                    d="M -5 4 L -5 -1 L 0 -5 L 5 -1 L 5 4 Z"
                    className="fill-slate-600 dark:fill-slate-300 stroke-white dark:stroke-slate-900"
                    strokeWidth="0.9"
                  />
                </g>
              ))}

            {/* Fire Stations Layer */}
            {layers.firefighters &&
              commune.fireStations.map((fs) => (
                <g key={fs.id} transform={`translate(${fs.x}, ${fs.y})`}>
                  <rect
                    x="-10"
                    y="-7"
                    width="20"
                    height="14"
                    rx="3"
                    className={`${
                      fs.assigned ? 'fill-red-600' : 'fill-rose-700'
                    } stroke-white dark:stroke-slate-900`}
                    strokeWidth="1.2"
                  />
                  <text
                    x="0"
                    y="3"
                    textAnchor="middle"
                    className="fill-white font-bold font-mono"
                    fontSize="7.5"
                  >
                    {fs.id}
                  </text>
                  <text
                    x="13"
                    y="3"
                    className="fill-rose-900 dark:fill-rose-200 font-semibold"
                    fontSize={8 * labelScale}
                  >
                    {fs.id} · {fs.etaMinutes}m
                  </text>
                </g>
              ))}

            {/* Pending Citizen Reports with Azimuth Cones */}
            {communePending.map((item) => {
              const angle = ((item.azimuthDeg ?? 45) - 90) * (Math.PI / 180);
              const coneLen = 44;
              const x2 = Math.cos(angle) * coneLen;
              const y2 = Math.sin(angle) * coneLen;
              return (
                <g key={item.id} transform={`translate(${item.x}, ${item.y})`}>
                  {item.type === 'citizen' && (
                    <line
                      x1="0"
                      y1="0"
                      x2={x2}
                      y2={y2}
                      className="stroke-amber-500"
                      strokeWidth="2"
                      strokeDasharray="3 2"
                    />
                  )}
                  <circle
                    r="6"
                    className="fill-amber-500 stroke-white dark:stroke-slate-900"
                    strokeWidth="1.5"
                  />
                  <text
                    x="9"
                    y="3"
                    className="fill-amber-900 dark:fill-amber-200 font-semibold"
                    fontSize={7.5 * labelScale}
                  >
                    {item.type === 'citizen' ? 'Reporte' : 'Anomalía'}
                  </text>
                </g>
              );
            })}

            {/* Thermal Towers 360° Layer */}
            {layers.cameras &&
              towers.map((t, idx) => {
                const isHot = t.currentTemp >= 45 || t.status === 'anomaly';
                const anchorLeft = t.x > 290;
                const yShift = idx % 2 === 0 ? -10 : 14;
                return (
                  <g key={t.id} transform={`translate(${t.x}, ${t.y})`}>
                    <circle
                      r={isHot ? 14 : 9}
                      className={
                        isHot
                          ? 'fill-red-500/20 stroke-red-500/60'
                          : 'fill-sky-500/15 stroke-sky-600/40'
                      }
                      strokeWidth="0.8"
                    />
                    <polygon
                      points="0,-6 5,5 -5,5"
                      className={`${
                        isHot
                          ? 'fill-red-600'
                          : t.status === 'maintenance'
                          ? 'fill-amber-500'
                          : 'fill-slate-800 dark:fill-sky-300'
                      } stroke-white dark:stroke-slate-900`}
                      strokeWidth="1"
                    />
                    <text
                      x={anchorLeft ? -9 : 9}
                      y={yShift}
                      textAnchor={anchorLeft ? 'end' : 'start'}
                      className={`font-mono font-semibold ${
                        isHot
                          ? 'fill-red-700 dark:fill-red-300'
                          : 'fill-slate-800 dark:fill-slate-200'
                      }`}
                      fontSize={8 * labelScale}
                    >
                      {t.id} · {t.currentTemp}°C
                    </text>
                  </g>
                );
              })}

            {/* User GPS Marker */}
            <g transform={`translate(${currentUserPos.x}, ${currentUserPos.y})`}>
              <circle r="11" className="fill-blue-600/20" />
              <circle
                r="6"
                className="fill-blue-600 stroke-white dark:stroke-slate-900"
                strokeWidth="2"
              />
              <text
                x="10"
                y="-6"
                className="fill-blue-900 dark:fill-blue-200 font-bold"
                fontSize={8.5 * labelScale}
              >
                {language === 'es' ? 'Tú' : 'You'}
              </text>
            </g>
          </g>
        </svg>

        {/* Map Zoom & Fullscreen Controls */}
        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5 bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 rounded-lg p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.4, +(z + 0.25).toFixed(2)))}
            className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors"
            aria-label="Zoom in"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.85, +(z - 0.25).toFixed(2)))}
            className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors"
            aria-label="Zoom out"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={resetView}
            className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors"
            aria-label="Reset view"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          {onFullscreenToggle && (
            <button
              type="button"
              onClick={onFullscreenToggle}
              className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors"
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          )}
        </div>

        {/* Bottom-left coordinate reference */}
        <div className="absolute bottom-2 left-2.5 px-2 py-1 rounded bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-700/80 text-[11px] font-mono text-slate-700 dark:text-slate-300 tabular-nums">
          {commune.name} · {commune.coords}
        </div>
      </div>

      {/* Layer Checkboxes */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-1">
        {(
          [
            { key: 'cameras', es: 'Cámaras', en: 'Cameras' },
            { key: 'firefighters', es: 'Bomberos', en: 'Fire Dept' },
            { key: 'houses', es: 'Casas', en: 'Homes' },
            { key: 'route', es: 'Ruta', en: 'Route' },
          ] as const
        ).map((item) => (
          <label
            key={item.key}
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none min-h-[36px]"
          >
            <input
              type="checkbox"
              checked={layers[item.key]}
              onChange={() => onToggleLayer(item.key)}
              className="w-4 h-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
            />
            <span>{item[language]}</span>
          </label>
        ))}
      </div>
    </div>
  );
};
