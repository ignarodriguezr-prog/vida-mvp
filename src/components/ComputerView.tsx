import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Flame,
  Radio,
  Shield,
  ShieldAlert,
  Truck,
  Users,
  Wrench,
} from 'lucide-react';
import { COMMUNE_LIST } from '../data/communes';
import { TRANSLATIONS } from '../data/i18n';
import {
  AlertLevel,
  AuditEntry,
  CommuneData,
  CommuneId,
  DesktopRole,
  Language,
  MapLayerVisibility,
  PendingValidationItem,
  ThemeMode,
  ThermalTower,
  TowerInspection,
  UserProfile,
} from '../types/vida';
import { CommuneMap } from './CommuneMap';

type OperatorSubTab = 'monitoring' | 'audit' | 'settings';

interface ComputerViewProps {
  desktopRole: DesktopRole;
  onChangeDesktopRole: (role: DesktopRole) => void;
  commune: CommuneData;
  onChangeCommune: (c: CommuneId) => void;
  towers: ThermalTower[];
  onToggleTowerAnomaly: (towerId: string) => void;
  alertLevel: AlertLevel;
  fireSpreadFactor: number;
  layers: MapLayerVisibility;
  onToggleLayer: (key: keyof MapLayerVisibility) => void;
  pendingItems: PendingValidationItem[];
  onValidateDispatch: (itemId: string, level: AlertLevel) => void;
  onDiscardPending: (itemId: string) => void;
  auditLog: AuditEntry[];
  onToggleAssignStation: (stationId: string) => void;
  onActivateEvacuation: () => void;
  onMarkControlled: () => void;
  onSaveInspection: (inspection: TowerInspection) => void;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  theme: ThemeMode;
  onChangeTheme: (t: ThemeMode) => void;
  activeCitizenUser: UserProfile | null;
}

export const ComputerView: React.FC<ComputerViewProps> = ({
  desktopRole,
  onChangeDesktopRole,
  commune,
  onChangeCommune,
  towers,
  onToggleTowerAnomaly,
  alertLevel,
  fireSpreadFactor,
  layers,
  onToggleLayer,
  pendingItems,
  onValidateDispatch,
  onDiscardPending,
  auditLog,
  onToggleAssignStation,
  onActivateEvacuation,
  onMarkControlled,
  onSaveInspection,
  language,
  onChangeLanguage,
  theme,
  onChangeTheme,
  activeCitizenUser,
}) => {
  const t = TRANSLATIONS[language];
  const [opTab, setOpTab] = useState<OperatorSubTab>('monitoring');
  const [dispatchLevels, setDispatchLevels] = useState<Record<string, AlertLevel>>({});
  const [auditSearch, setAuditSearch] = useState('');
  const [mapFullscreen, setMapFullscreen] = useState(false);

  // Technician daily inspection state per tower
  const [inspections, setInspections] = useState<
    Record<
      string,
      {
        calibrated: boolean;
        lensClean: boolean;
        powerChecked: boolean;
        resultingStatus: 'operative' | 'maintenance' | 'anomaly';
        observations: string;
        savedNotice?: string;
      }
    >
  >({});

  const communePending = pendingItems.filter(
    (item) => item.commune === commune.key && item.status === 'pending'
  );

  const filteredAudit = auditLog.filter((entry) => {
    if (!auditSearch.trim()) return true;
    const q = auditSearch.toLowerCase();
    return (
      entry.actor.toLowerCase().includes(q) ||
      entry.actionEs.toLowerCase().includes(q) ||
      entry.actionEn.toLowerCase().includes(q) ||
      entry.commune.toLowerCase().includes(q)
    );
  });

  const getInspectionState = (tower: ThermalTower) =>
    inspections[tower.id] ?? {
      calibrated: true,
      lensClean: true,
      powerChecked: true,
      resultingStatus: tower.status,
      observations: '',
    };

  const updateInspectionField = (
    tower: ThermalTower,
    patch: Partial<{
      calibrated: boolean;
      lensClean: boolean;
      powerChecked: boolean;
      resultingStatus: 'operative' | 'maintenance' | 'anomaly';
      observations: string;
      savedNotice?: string;
    }>
  ) => {
    const current = getInspectionState(tower);
    setInspections((prev) => ({
      ...prev,
      [tower.id]: { ...current, ...patch },
    }));
  };

  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-5 space-y-5">
      {/* Alcance: los perfiles institucionales no forman parte del Sprint 1 */}
      <div
        data-testid="sprint2-notice"
        className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 text-xs text-slate-600 dark:text-slate-400"
      >
        <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">HU-08 · Sprint 2 · </span>
        {language === 'es'
          ? 'Vista previa de los perfiles institucionales (operador, autoridad y técnico). No forma parte del MVP del Sprint 1, que cubre a residentes y visitantes (HU-01 a HU-06).'
          : 'Preview of institutional profiles (operator, authority and technician). Not part of the Sprint 1 MVP, which covers residents and visitors (HU-01 to HU-06).'}
      </div>
      {/* Institutional Role Switcher & Commune Selector Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-200/75 dark:bg-slate-800/90 w-fit">
          {(
            [
              { id: 'operator', label: t.roleOperator, Icon: ShieldAlert },
              { id: 'authority', label: t.roleAuthority, Icon: Shield },
              { id: 'technician', label: t.roleTechnician, Icon: Wrench },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = desktopRole === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChangeDesktopRole(id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors min-h-[38px] ${
                  active
                    ? 'bg-[#113224] text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-700/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {desktopRole === 'operator' && (
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              {(
                [
                  { id: 'monitoring', label: t.navMonitoring },
                  { id: 'audit', label: t.navAudit },
                  { id: 'settings', label: t.navSettings },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setOpTab(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                    opTab === tab.id
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2">
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap">
              {t.commune}:
            </label>
            <select
              value={commune.key}
              onChange={(e) => onChangeCommune(e.target.value as CommuneId)}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-900 dark:text-white min-h-[38px]"
            >
              {COMMUNE_LIST.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.name} · {c.region}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* ROLE 1: OPERADOR NOC/SOC (HU-08) */}
      {desktopRole === 'operator' && (
        <>
          {opTab === 'monitoring' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                    {t.nocTitle} · {commune.name}
                  </h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    {commune.region} · {commune.weather.tempC} °C · {commune.weather.humidityPct}% HR ·{' '}
                    {commune.weather.windKmh} km/h {commune.weather.windDir}
                  </p>
                </div>
                <div className="flex items-center gap-3 text-xs font-medium">
                  <span
                    className={`px-3 py-1.5 rounded-lg font-semibold ${
                      alertLevel === 0
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                        : 'bg-red-600 text-white'
                    }`}
                  >
                    {alertLevel === 0
                      ? language === 'es'
                        ? 'Estado nominal (Nivel 0)'
                        : 'Nominal status (Level 0)'
                      : `${language === 'es' ? 'Incendio activo Nivel' : 'Active Wildfire Level'} ${alertLevel}`}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Left: Surveillance Map */}
                <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      {t.surveillanceMap}
                    </h2>
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                      FIRMS / Sentinel-2 / Cámaras 360°
                    </span>
                  </div>
                  <CommuneMap
                    commune={commune}
                    towers={towers}
                    alertLevel={alertLevel}
                    fireSpreadFactor={fireSpreadFactor}
                    layers={layers}
                    onToggleLayer={onToggleLayer}
                    language={language}
                    pendingItems={pendingItems}
                    isFullscreen={mapFullscreen}
                    onFullscreenToggle={() => setMapFullscreen((v) => !v)}
                  />
                </div>

                {/* Right: Validation Queue & Thermal Towers Table */}
                <div className="lg:col-span-5 space-y-5">
                  {/* Validation Queue */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                        {t.pendingValidation} ({communePending.length})
                      </h2>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        CAP / SIDCO / 132
                      </span>
                    </div>

                    {communePending.length === 0 ? (
                      <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
                        {language === 'es'
                          ? 'Sin anomalías ni reportes ciudadanos pendientes en esta comuna.'
                          : 'No pending thermal anomalies or citizen reports in this commune.'}
                      </div>
                    ) : (
                      <div className="space-y-2.5 max-h-[270px] overflow-y-auto vida-scroll pr-1">
                        {communePending.map((item) => {
                          const selectedLevel = dispatchLevels[item.id] ?? item.suggestedLevel;
                          return (
                            <div
                              key={item.id}
                              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-3 space-y-2"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <div className={`text-xs font-bold ${item.verified === false ? 'text-amber-700 dark:text-amber-400' : 'text-slate-900 dark:text-white'}`}>
                                    {language === 'es' ? item.titleEs : item.titleEn}
                                  </div>
                                  <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                                    {language === 'es' ? item.detailEs : item.detailEn}
                                  </div>
                                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                                    {item.timestamp} · {item.coords}
                                    {item.azimuthDeg !== undefined ? ` · Azimut ${item.azimuthDeg}°` : ''}
                                  </div>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 pt-1">
                                <select
                                  value={selectedLevel}
                                  onChange={(e) =>
                                    setDispatchLevels((prev) => ({
                                      ...prev,
                                      [item.id]: Number(e.target.value) as AlertLevel,
                                    }))
                                  }
                                  className="px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium"
                                >
                                  <option value={1}>Nivel 1 (Preventiva)</option>
                                  <option value={2}>Nivel 2 (Riesgo)</option>
                                  <option value={3}>Nivel 3 (Evacuación SAE)</option>
                                </select>

                                <button
                                  type="button"
                                  onClick={() => onValidateDispatch(item.id, selectedLevel)}
                                  className="px-3 py-1.5 rounded bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-semibold transition-colors"
                                >
                                  {t.validateDispatch}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDiscardPending(item.id)}
                                  className="px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                                >
                                  {t.discard}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Live Thermal Towers Table */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                        {t.thermalTowers}
                      </h2>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {language === 'es' ? 'Clic para probar anomalía' : 'Click to test anomaly'}
                      </span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                            <th className="py-2 font-semibold">ID</th>
                            <th className="py-2 font-semibold">Estado</th>
                            <th className="py-2 font-semibold text-right">Temp</th>
                            <th className="py-2 font-semibold text-right">Enlace</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {towers.map((tw) => {
                            const isHot = tw.status === 'anomaly' || tw.currentTemp >= 45;
                            return (
                              <tr
                                key={tw.id}
                                onClick={() => onToggleTowerAnomaly(tw.id)}
                                className="hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer transition-colors"
                              >
                                <td className="py-2.5 font-mono font-semibold text-slate-900 dark:text-white">
                                  {tw.id}
                                </td>
                                <td className="py-2.5">
                                  <span
                                    className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                                      isHot
                                        ? 'bg-red-600 text-white'
                                        : tw.status === 'maintenance'
                                        ? 'bg-amber-500 text-slate-950'
                                        : 'bg-emerald-700 text-white'
                                    }`}
                                  >
                                    {isHot
                                      ? t.statusAnomaly
                                      : tw.status === 'maintenance'
                                      ? t.statusMaintenance
                                      : t.statusOperative}
                                  </span>
                                </td>
                                <td
                                  className={`py-2.5 text-right font-mono font-bold tabular-nums ${
                                    isHot
                                      ? 'text-red-600 dark:text-red-400'
                                      : 'text-slate-900 dark:text-slate-100'
                                  }`}
                                >
                                  {tw.currentTemp} °C
                                </td>
                                <td className="py-2.5 text-right text-slate-600 dark:text-slate-400">
                                  {tw.link}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {opTab === 'audit' && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    {language === 'es'
                      ? 'Registro inmutable de auditoría y trazabilidad (RNF-07)'
                      : 'Immutable Audit & Traceability Log (RNF-07)'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {language === 'es'
                      ? 'Eventos de detección, reportes ciudadanos, despachos CAP/SIDCO e inspecciones técnicas.'
                      : 'Detection events, citizen reports, CAP/SIDCO dispatches, and field inspections.'}
                  </p>
                </div>
                <input
                  type="search"
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  placeholder={language === 'es' ? 'Filtrar eventos...' : 'Filter events...'}
                  className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs w-full sm:w-64"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2.5 px-2 font-semibold">Hora</th>
                      <th className="py-2.5 px-2 font-semibold">Actor</th>
                      <th className="py-2.5 px-2 font-semibold">Comuna</th>
                      <th className="py-2.5 px-2 font-semibold">Evento</th>
                      <th className="py-2.5 px-2 font-semibold text-right">Canal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredAudit.map((entry) => (
                      <tr key={entry.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-2.5 px-2 font-mono tabular-nums text-slate-600 dark:text-slate-400">
                          {entry.timestamp}
                        </td>
                        <td className="py-2.5 px-2 font-semibold text-slate-900 dark:text-white">
                          {entry.actor}
                        </td>
                        <td className="py-2.5 px-2 capitalize text-slate-700 dark:text-slate-300">
                          {entry.commune}
                        </td>
                        <td className="py-2.5 px-2 text-slate-700 dark:text-slate-200">
                          {language === 'es' ? entry.actionEs : entry.actionEn}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono text-slate-600 dark:text-slate-400">
                          {entry.channel}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {opTab === 'settings' && (
            <div className="max-w-xl rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {t.navSettings} · NOC/SOC
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.settingsLanguage}
                  </span>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                    {(['es', 'en'] as const).map((lng) => (
                      <button
                        key={lng}
                        type="button"
                        onClick={() => onChangeLanguage(lng)}
                        className={`py-2 rounded text-xs font-semibold ${
                          language === lng
                            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {lng === 'es' ? 'Español' : 'English'}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.settingsTheme}
                  </span>
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                    {(
                      [
                        { id: 'light', label: t.themeLight },
                        { id: 'dark', label: t.themeDark },
                        { id: 'system', label: t.themeSystem },
                      ] as const
                    ).map((th) => (
                      <button
                        key={th.id}
                        type="button"
                        onClick={() => onChangeTheme(th.id)}
                        className={`py-2 rounded text-xs font-semibold ${
                          theme === th.id
                            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {th.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* ROLE 2: AUTORIDAD (CONAF / BOMBEROS / SENAPRED) */}
      {desktopRole === 'authority' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                {t.authorityTitle} · {commune.name}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                CONAF (SIDCO) · Bomberos de Chile (132) · SENAPRED (Protocolo CAP / SAE)
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <CommuneMap
                commune={commune}
                towers={towers}
                alertLevel={alertLevel}
                fireSpreadFactor={fireSpreadFactor}
                layers={layers}
                onToggleLayer={onToggleLayer}
                language={language}
                pendingItems={pendingItems}
                isFullscreen={mapFullscreen}
                onFullscreenToggle={() => setMapFullscreen((v) => !v)}
              />
            </div>

            <div className="lg:col-span-5 space-y-4">
              {/* Fire Station Dispatch */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Truck className="w-4 h-4 text-rose-700" />
                  <span>{t.assignStations}</span>
                </h2>
                <div className="space-y-2">
                  {commune.fireStations.map((fs) => (
                    <div
                      key={fs.id}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {fs.id} · {fs.name}
                        </div>
                        <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                          ETA {fs.etaMinutes} min · {fs.unitsAvailable}{' '}
                          {language === 'es' ? 'carros disponibles' : 'units ready'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleAssignStation(fs.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors min-h-[36px] ${
                          fs.assigned
                            ? 'bg-emerald-700 text-white'
                            : 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                        }`}
                      >
                        {fs.assigned
                          ? language === 'es'
                            ? 'Despachado'
                            : 'Dispatched'
                          : language === 'es'
                          ? 'Asignar'
                          : 'Assign'}
                      </button>
                    </div>
                  ))}
                </div>

                {/* Official Evacuation Trigger */}
                <div className="pt-2 space-y-2">
                  <button
                    type="button"
                    onClick={onActivateEvacuation}
                    className="w-full py-3 px-4 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors min-h-[44px]"
                  >
                    <AlertTriangle className="w-4 h-4" />
                    <span>{t.activateEvacuation}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onMarkControlled}
                    className="w-full py-2.5 px-4 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors min-h-[42px]"
                  >
                    {t.markControlled}
                  </button>
                </div>
              </div>

              {/* Vulnerable Households Prioritization */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                  <span>{t.vulnerableList}</span>
                </h2>
                <div className="space-y-2">
                  {activeCitizenUser &&
                    activeCitizenUser.commune === commune.key &&
                    (activeCitizenUser.riskConditions.reducedMobility ||
                      activeCitizenUser.riskConditions.elderly ||
                      activeCitizenUser.riskConditions.pets) && (
                      <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {activeCitizenUser.name} ({language === 'es' ? 'Perfil móvil activo' : 'Active mobile user'})
                        </div>
                        <div className="text-slate-700 dark:text-slate-300 mt-0.5">
                          {[
                            activeCitizenUser.riskConditions.reducedMobility && t.reducedMobility,
                            activeCitizenUser.riskConditions.elderly && t.elderly,
                            activeCitizenUser.riskConditions.pets && t.pets,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </div>
                      </div>
                    )}
                  {commune.vulnerableHouseholds.map((vh) => (
                    <div
                      key={vh.id}
                      className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs"
                    >
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {vh.address}
                      </div>
                      <div className="text-slate-600 dark:text-slate-400 mt-0.5">
                        {language === 'es' ? vh.conditionEs : vh.conditionEn} · {vh.residents}{' '}
                        {language === 'es' ? 'personas' : 'residents'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ROLE 3: TÉCNICO DE MANTENIMIENTO */}
      {desktopRole === 'technician' && (
        <div className="space-y-5">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              {t.techTitle} · {commune.name}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {language === 'es'
                ? 'Protocolo preventivo diario de óptica térmica, limpieza de ceniza y respaldo energético.'
                : 'Daily preventive protocol for thermal optics, ash cleaning, and power backup.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {towers.map((tower) => {
              const st = getInspectionState(tower);
              return (
                <div
                  key={tower.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold font-mono text-slate-900 dark:text-white">
                        {tower.id}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{tower.name}</div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                        tower.status === 'operative'
                          ? 'bg-emerald-700 text-white'
                          : tower.status === 'maintenance'
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-red-600 text-white'
                      }`}
                    >
                      {tower.status === 'operative'
                        ? t.statusOperative
                        : tower.status === 'maintenance'
                        ? t.statusMaintenance
                        : t.statusAnomaly}
                    </span>
                  </div>

                  <div className="space-y-2 pt-1 text-xs">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={st.calibrated}
                        onChange={(e) =>
                          updateInspectionField(tower, { calibrated: e.target.checked })
                        }
                        className="w-4 h-4 rounded text-emerald-700"
                      />
                      <span>{t.techCalibrated}</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={st.lensClean}
                        onChange={(e) =>
                          updateInspectionField(tower, { lensClean: e.target.checked })
                        }
                        className="w-4 h-4 rounded text-emerald-700"
                      />
                      <span>{t.techLensClean}</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={st.powerChecked}
                        onChange={(e) =>
                          updateInspectionField(tower, { powerChecked: e.target.checked })
                        }
                        className="w-4 h-4 rounded text-emerald-700"
                      />
                      <span>{t.techPowerChecked}</span>
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      {t.resultingStatus}
                    </label>
                    <select
                      value={st.resultingStatus}
                      onChange={(e) =>
                        updateInspectionField(tower, {
                          resultingStatus: e.target.value as 'operative' | 'maintenance' | 'anomaly',
                        })
                      }
                      className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium"
                    >
                      <option value="operative">{t.statusOperative}</option>
                      <option value="maintenance">{t.statusMaintenance}</option>
                      <option value="anomaly">{t.statusAnomaly}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      {t.observations}
                    </label>
                    <textarea
                      rows={2}
                      value={st.observations}
                      onChange={(e) =>
                        updateInspectionField(tower, { observations: e.target.value })
                      }
                      placeholder={
                        language === 'es'
                          ? 'Calibración térmica OK, batería al 98%...'
                          : 'Thermal calibration OK, battery at 98%...'
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const now = new Date().toLocaleTimeString('es-CL', {
                        hour: '2-digit',
                        minute: '2-digit',
                      });
                      onSaveInspection({
                        towerId: tower.id,
                        commune: commune.key,
                        calibrated: st.calibrated,
                        lensClean: st.lensClean,
                        powerChecked: st.powerChecked,
                        resultingStatus: st.resultingStatus,
                        observations: st.observations,
                        updatedAt: now,
                      });
                      updateInspectionField(tower, {
                        savedNotice: `${language === 'es' ? 'Registrada' : 'Saved'} · ${now}`,
                      });
                    }}
                    className="w-full py-2.5 px-3 rounded-lg bg-[#113224] hover:bg-[#184733] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors min-h-[40px]"
                  >
                    <ClipboardCheck className="w-3.5 h-3.5" />
                    <span>{t.saveInspection}</span>
                  </button>

                  {st.savedNotice && (
                    <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{st.savedNotice}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Redundant Links Health Panel */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Radio className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <span>{t.linksTitle}</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              {[
                {
                  title: 'Fibra óptica soterrada (1,5 m)',
                  detail: 'Enlace primario Tier IV · 99,999%',
                  state: 'Activo',
                },
                {
                  title: 'Constelación Satelital LEO',
                  detail: 'Respaldo automático ante corte terrestre',
                  state: 'En línea',
                },
                {
                  title: 'Red LoRaWAN / Mesh',
                  detail: 'Telemetría de sensores y sirenas 130 dB',
                  state: 'Nominal',
                },
                {
                  title: 'Cell Broadcast (SAE) + FM/RDS',
                  detail: 'Despacho masivo sin internet móvil',
                  state: 'Listo',
                },
              ].map((lnk) => (
                <div
                  key={lnk.title}
                  className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-1"
                >
                  <div className="font-semibold text-slate-900 dark:text-white">{lnk.title}</div>
                  <div className="text-slate-500 dark:text-slate-400">{lnk.detail}</div>
                  <div className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                    {lnk.state}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
