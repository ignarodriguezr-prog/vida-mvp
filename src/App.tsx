import React, { useEffect, useMemo, useState } from 'react';
import { Monitor, Moon, Smartphone, Sun } from 'lucide-react';
import { ComputerView } from './components/ComputerView';
import { PhoneView } from './components/PhoneView';
import { COMMUNES } from './data/communes';
import { TRANSLATIONS } from './data/i18n';
import {
  AlertLevel,
  AuditEntry,
  CommuneData,
  CommuneId,
  DesktopRole,
  Language,
  MapLayerVisibility,
  MeshMessage,
  PendingValidationItem,
  ThemeMode,
  ThermalTower,
  TowerInspection,
  UserProfile,
  ViewMode,
} from './types/vida';
import { sirenEngine } from './utils/audio';
import { buildCitizenReport, shouldPlaySiren } from './domain/emergency';
import { canDo } from './domain/roles';
import { DemoEvent, DemoProgress, EMPTY_PROGRESS, recordEvent } from './domain/acceptance';
import { shouldShowCriticalAlert } from './domain/emergency';

const STORAGE_KEY_USER = 'vida_citizen_profile_v1';

const INITIAL_PENDING: PendingValidationItem[] = [
  {
    id: 'pend-1',
    commune: 'valparaiso',
    type: 'thermal',
    titleEs: 'Anomalía térmica · torre VAL-T2',
    titleEn: 'Thermal anomaly · tower VAL-T2',
    detailEs: 'Lectura infrarroja 145 °C en sector Placilla Norte (>45 °C umbral).',
    detailEn: 'Infrared reading 145 °C at Placilla Norte sector (>45 °C threshold).',
    coords: '-33.0581, -71.5940',
    suggestedLevel: 3,
    timestamp: '19:13',
    status: 'pending',
    x: 286,
    y: 298,
  },
  {
    id: 'pend-2',
    commune: 'valparaiso',
    type: 'citizen',
    titleEs: 'Reporte de Humo · Camila Rojas · Valparaíso',
    titleEn: 'Smoke Report · Camila Rojas · Valparaíso',
    detailEs: 'Columna de humo visible hacia el cerro. Captura adjunta.',
    detailEn: 'Visible smoke plume toward the hill. Photo attached.',
    coords: '-33.0470, -71.6130',
    azimuthDeg: 45,
    suggestedLevel: 2,
    timestamp: '19:15',
    status: 'pending',
    x: 188,
    y: 274,
    hasPhoto: true,
  },
  {
    id: 'pend-3',
    commune: 'vina',
    type: 'thermal',
    titleEs: 'Anomalía térmica · torre VIN-T1',
    titleEn: 'Thermal anomaly · tower VIN-T1',
    detailEs: 'Incremento rápido +18 °C sobre línea base en Jardín Botánico.',
    detailEn: 'Rapid +18 °C spike over baseline near Botanical Garden.',
    coords: '-33.0280, -71.5012',
    suggestedLevel: 2,
    timestamp: '19:11',
    status: 'pending',
    x: 305,
    y: 175,
  },
];

const INITIAL_MESH: MeshMessage[] = [
  {
    id: 'm1',
    sender: 'Javiera M.',
    sector: 'Cerro La Cruz',
    statusType: 'safe',
    textEs: 'Estoy a salvo en Zona Segura B (Muelle Barón).',
    textEn: 'I am safe at Safe Zone B (Muelle Barón).',
    timestamp: '19:10',
    hops: 2,
    via: 'BLE Mesh',
  },
  {
    id: 'm2',
    sender: 'Carlos P.',
    sector: 'Rodelillo',
    statusType: 'blocked',
    textEs: 'Camino bloqueado por humo denso en subida Santos Ossa.',
    textEn: 'Road blocked by heavy smoke on Santos Ossa uphill.',
    timestamp: '19:14',
    hops: 3,
    via: 'LoRa Relay',
  },
];

const INITIAL_AUDIT: AuditEntry[] = [
  {
    id: 'aud-1',
    timestamp: '19:08',
    actor: 'Sistema V.I.D.A.',
    commune: 'valparaiso',
    actionEs: 'Ingesta satelital NASA FIRMS / Sentinel-2 sincronizada.',
    actionEn: 'NASA FIRMS / Sentinel-2 satellite ingestion synchronized.',
    channel: 'LEO + Fibra',
  },
  {
    id: 'aud-2',
    timestamp: '19:13',
    actor: 'Torre VAL-T2',
    commune: 'valparaiso',
    actionEs: 'Anomalía térmica detectada (>45 °C) enviada a cola NOC.',
    actionEn: 'Thermal anomaly detected (>45 °C) queued for NOC validation.',
    channel: 'LoRaWAN',
  },
];

export default function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('phone');
  const [desktopRole, setDesktopRole] = useState<DesktopRole>('operator');
  const [language, setLanguage] = useState<Language>('es');
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [communeId, setCommuneId] = useState<CommuneId>('valparaiso');
  const [offlineMode, setOfflineMode] = useState(false);

  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_USER);
      return raw ? (JSON.parse(raw) as UserProfile) : null;
    } catch {
      return null;
    }
  });

  // Dynamic commune state (allows live tower temps, fire station assignment, etc.)
  const [communesState, setCommunesState] = useState<Record<CommuneId, CommuneData>>(COMMUNES);
  const [alertLevel, setAlertLevel] = useState<AlertLevel>(0);
  const [alertSince, setAlertSince] = useState('19:13');
  const [alertDismissed, setAlertDismissed] = useState(false);
  const [sirenMuted, setSirenMuted] = useState(false);
  const [fireSpreadFactor, setFireSpreadFactor] = useState(1);

  const [layers, setLayers] = useState<MapLayerVisibility>({
    cameras: true,
    firefighters: true,
    houses: true,
    route: true,
  });

  const [pendingItems, setPendingItems] = useState<PendingValidationItem[]>(INITIAL_PENDING);
  const [meshMessages, setMeshMessages] = useState<MeshMessage[]>(INITIAL_MESH);
  const [auditLog, setAuditLog] = useState<AuditEntry[]>(INITIAL_AUDIT);

  const [demoProgress, setDemoProgress] = useState<DemoProgress>(EMPTY_PROGRESS);
  const markDemo = (event: DemoEvent, role = user?.role) => {
    if (!role) return;
    setDemoProgress((p) => recordEvent(p, role, event));
  };
  const changeLanguage = (lang: Language) => {
    setLanguage(lang);
    markDemo('language_changed');
  };
  const changeTheme = (mode: ThemeMode) => {
    setTheme(mode);
    markDemo('theme_changed');
  };

  const t = TRANSLATIONS[language];
  const currentCommune = communesState[communeId];

  // Apply Dark / Light / System theme cleanly on <html>
  useEffect(() => {
    const root = document.documentElement;
    const apply = (isDark: boolean) => {
      if (isDark) root.classList.add('dark');
      else root.classList.remove('dark');
    };

    if (theme === 'dark') {
      apply(true);
      return;
    }
    if (theme === 'light') {
      apply(false);
      return;
    }
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    apply(mq.matches);
    const handler = (e: MediaQueryListEvent) => apply(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [theme]);

  // Persist citizen user profile
  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_KEY_USER);
      }
    } catch {
      // ignore storage quota errors
    }
  }, [user]);

  // Lightweight 3-second tick: updates fire perimeter SVG scale & tower thermal micro-variation
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (alertLevel > 0) {
        setFireSpreadFactor((f) => (f >= 1.24 ? 0.96 : +(f + 0.04).toFixed(2)));
      }
      setCommunesState((prev) => {
        const target = prev[communeId];
        const updatedTowers: ThermalTower[] = target.towers.map((tw, idx) => {
          if (tw.status === 'anomaly') {
            return { ...tw, currentTemp: Math.max(82, tw.baseTemp + (idx === 1 ? 112 : 58)) };
          }
          const delta = Math.round(Math.sin(Date.now() / 4000 + idx) * 1.2);
          return { ...tw, currentTemp: tw.baseTemp + delta };
        });
        return {
          ...prev,
          [communeId]: { ...target, towers: updatedTowers },
        };
      });
    }, 3000);
    return () => window.clearInterval(interval);
  }, [alertLevel, communeId]);

  // HU-02: registra que el perfil actual recibió la alerta crítica
  useEffect(() => {
    if (viewMode === 'phone' && user && shouldShowCriticalAlert(user, alertLevel, alertDismissed)) {
      setDemoProgress((p) => recordEvent(p, user.role, 'alert_received'));
    }
  }, [viewMode, user, alertLevel, alertDismissed]);

  // Manage siren audio lifecycle cleanly
  useEffect(() => {
    if (viewMode === 'phone' && shouldPlaySiren(user, alertLevel, alertDismissed, sirenMuted)) {
      sirenEngine.start();
    } else {
      sirenEngine.stop();
    }
    return () => {
      sirenEngine.stop();
    };
  }, [alertLevel, sirenMuted, alertDismissed, viewMode, user]);

  const nowTime = () =>
    new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hour12: false });

  const appendAudit = (
    actor: string,
    actionEs: string,
    actionEn: string,
    channel: string,
    level?: AlertLevel
  ) => {
    setAuditLog((prev) => [
      {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: nowTime(),
        actor,
        commune: communeId,
        actionEs,
        actionEn,
        level,
        channel,
      },
      ...prev,
    ]);
  };

  const triggerAlert = (level: AlertLevel, sourceActor: string) => {
    const time = nowTime();
    setAlertLevel(level);
    setAlertSince(time);
    setAlertDismissed(false);
    setSirenMuted(false);
    if (level > 0) {
      // Highlight tower T2 as thermal anomaly during active incident
      setCommunesState((prev) => {
        const c = prev[communeId];
        const towers = c.towers.map((tw, idx) =>
          idx === 1 ? { ...tw, status: 'anomaly' as const, currentTemp: 145 } : tw
        );
        return { ...prev, [communeId]: { ...c, towers } };
      });
      appendAudit(
        sourceActor,
        `Alerta Nivel ${level} despachada a ${currentCommune.name} (SAE + FM/RDS + App).`,
        `Level ${level} alert dispatched to ${currentCommune.name} (SAE + FM/RDS + App).`,
        'CAP / SAE',
        level
      );
    }
  };

  const clearAlert = (sourceActor = 'Operador / Autoridad') => {
    sirenEngine.stop();
    setAlertLevel(0);
    setAlertDismissed(false);
    setCommunesState((prev) => {
      const c = prev[communeId];
      const towers = c.towers.map((tw) => ({
        ...tw,
        status: 'operative' as const,
        currentTemp: tw.baseTemp,
      }));
      const fireStations = c.fireStations.map((fs) => ({ ...fs, assigned: false }));
      return { ...prev, [communeId]: { ...c, towers, fireStations } };
    });
    appendAudit(
      sourceActor,
      `Emergencia marcada como controlada en ${currentCommune.name}.`,
      `Incident marked controlled in ${currentCommune.name}.`,
      'SIDCO / CAP',
      0
    );
  };

  const handleToggleLayer = (key: keyof MapLayerVisibility) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmitCitizenReport = (azimuthDeg: number, note: string, hasPhoto: boolean) => {
    if (!user || !canDo(user.role, 'report_smoke')) return;
    const newItem = buildCitizenReport({
      user,
      commune: currentCommune,
      azimuthDeg,
      note,
      hasPhoto,
      time: nowTime(),
    });
    setPendingItems((prev) => [newItem, ...prev]);
    markDemo('report_sent');
    if (!newItem.verified) markDemo('unverified_report');
    appendAudit(
      user?.name ?? 'Ciudadano',
      `Reporte ciudadano enviado${newItem.verified ? '' : ' (NO VERIFICADO: cuenta visitante)'} (azimut ${azimuthDeg}°${hasPhoto ? ', con foto' : ''}).`,
      `Citizen report submitted${newItem.verified ? '' : ' (UNVERIFIED: visitor account)'} (azimuth ${azimuthDeg}°${hasPhoto ? ', photo attached' : ''}).`,
      offlineMode ? 'SAE' : 'App Móvil'
    );
  };

  const handleSendMesh = (statusType: 'safe' | 'blocked' | 'help') => {
    const textMap = {
      safe: {
        es: 'Estoy a salvo y en zona resguardada.',
        en: 'I am safe and in a sheltered zone.',
      },
      blocked: {
        es: 'Camino bloqueado por humo o caída de ramas.',
        en: 'Road blocked by smoke or fallen trees.',
      },
      help: {
        es: 'Necesito ayuda para evacuar en mi sector.',
        en: 'I need assistance evacuating my sector.',
      },
    }[statusType];

    const msg: MeshMessage = {
      id: `mesh-${Date.now()}`,
      sender: user?.name ?? 'Vecino',
      sector: currentCommune.name,
      statusType,
      textEs: textMap.es,
      textEn: textMap.en,
      timestamp: nowTime(),
      hops: 1,
      via: 'BLE Mesh',
    };
    setMeshMessages((prev) => [msg, ...prev]);
    appendAudit(
      user?.name ?? 'Ciudadano',
      `Estado Mesh difundido: "${textMap.es}"`,
      `Mesh status broadcast: "${textMap.en}"`,
      'Bluetooth Mesh'
    );
  };

  const handleValidateDispatch = (itemId: string, level: AlertLevel) => {
    setPendingItems((prev) =>
      prev.map((it) => (it.id === itemId ? { ...it, status: 'dispatched' } : it))
    );
    triggerAlert(level, 'Operador NOC/SOC');
  };

  const handleDiscardPending = (itemId: string) => {
    setPendingItems((prev) =>
      prev.map((it) => (it.id === itemId ? { ...it, status: 'discarded' } : it))
    );
    appendAudit(
      'Operador NOC/SOC',
      'Evento descartado tras verificación en cámaras 360°.',
      'Event discarded after 360° camera verification.',
      'Consola NOC'
    );
  };

  const handleToggleTowerAnomaly = (towerId: string) => {
    setCommunesState((prev) => {
      const c = prev[communeId];
      const towers = c.towers.map((tw) => {
        if (tw.id !== towerId) return tw;
        const nextStatus = tw.status === 'anomaly' ? ('operative' as const) : ('anomaly' as const);
        return {
          ...tw,
          status: nextStatus,
          currentTemp: nextStatus === 'anomaly' ? 112 : tw.baseTemp,
        };
      });
      return { ...prev, [communeId]: { ...c, towers } };
    });
  };

  const handleToggleAssignStation = (stationId: string) => {
    setCommunesState((prev) => {
      const c = prev[communeId];
      const fireStations = c.fireStations.map((fs) =>
        fs.id === stationId ? { ...fs, assigned: !fs.assigned } : fs
      );
      return { ...prev, [communeId]: { ...c, fireStations } };
    });
    appendAudit(
      'Autoridad / Comandante',
      `Unidad ${stationId} actualizada en despacho de ${currentCommune.name}.`,
      `Unit ${stationId} dispatch updated in ${currentCommune.name}.`,
      'Bomberos 132'
    );
  };

  const handleSaveInspection = (insp: TowerInspection) => {
    setCommunesState((prev) => {
      const c = prev[insp.commune];
      const towers = c.towers.map((tw) =>
        tw.id === insp.towerId
          ? {
              ...tw,
              status: insp.resultingStatus,
              lastCalibrated: insp.updatedAt,
              currentTemp: insp.resultingStatus === 'anomaly' ? 88 : tw.baseTemp,
            }
          : tw
      );
      return { ...prev, [insp.commune]: { ...c, towers } };
    });
    appendAudit(
      'Técnico de Terreno',
      `Inspección registrada en ${insp.towerId} (${insp.resultingStatus}).`,
      `Inspection logged for ${insp.towerId} (${insp.resultingStatus}).`,
      'App Terreno'
    );
  };

  const effectiveIsDark = useMemo(() => {
    if (theme === 'dark') return true;
    if (theme === 'light') return false;
    return typeof window !== 'undefined'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false;
  }, [theme]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Clean 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <span className="text-lg font-extrabold tracking-tight text-[#113224] dark:text-emerald-400 whitespace-nowrap shrink-0">
            V.I.D.A.
          </span>

          {/* Zone 2: Interchangeable Phone / Computer View Switcher + Quick Lang/Theme */}
          <div className="flex items-center gap-3 overflow-x-auto">
            <div
              role="tablist"
              aria-label="Selector de vista"
              className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/70 shrink-0"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'phone'}
                onClick={() => setViewMode('phone')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  viewMode === 'phone'
                    ? 'bg-[#113224] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>{t.phoneView}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'computer'}
                onClick={() => setViewMode('computer')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  viewMode === 'computer'
                    ? 'bg-[#113224] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>{t.computerView}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => changeLanguage(language === 'es' ? 'en' : 'es')}
              className="hidden sm:inline-flex items-center justify-center px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-mono font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
              aria-label="Cambiar idioma"
            >
              {language.toUpperCase()}
            </button>

            <button
              type="button"
              onClick={() => changeTheme(effectiveIsDark ? 'light' : 'dark')}
              className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
              aria-label="Alternar tema claro/oscuro"
            >
              {effectiveIsDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            {alertLevel < 3 ? (
              <button
                type="button"
                onClick={() => triggerAlert(3, 'Simulador V.I.D.A.')}
                className="px-3.5 py-2 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
              >
                {t.simulateAlert}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => clearAlert('Simulador V.I.D.A.')}
                className="px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
              >
                {t.stopAlert}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Interchangeable Stage */}
      <main className="flex-1">
        {viewMode === 'phone' ? (
          <PhoneView
            user={user}
            onLogin={(profile) => {
              setUser(profile);
              markDemo('registered', profile.role);
            }}
            onLogout={() => {
              sirenEngine.stop();
              setUser(null);
            }}
            onUpdateUser={(patch) => {
              setUser((prev) => (prev ? { ...prev, ...patch } : prev));
              if (patch.tutorialCompleted) markDemo('tutorial_done');
            }}
            commune={currentCommune}
            towers={currentCommune.towers}
            alertLevel={alertLevel}
            alertSince={alertSince}
            fireSpreadFactor={fireSpreadFactor}
            alertDismissed={alertDismissed}
            onDismissAlert={() => setAlertDismissed(true)}
            onReopenAlert={() => setAlertDismissed(false)}
            sirenMuted={sirenMuted}
            onToggleSiren={() => {
              if (!sirenMuted) markDemo('siren_muted');
              setSirenMuted((m) => !m);
            }}
            offlineMode={offlineMode}
            onToggleOffline={() => setOfflineMode((o) => !o)}
            language={language}
            onChangeLanguage={changeLanguage}
            theme={theme}
            onChangeTheme={changeTheme}
            onChangeCommune={setCommuneId}
            layers={layers}
            onToggleLayer={handleToggleLayer}
            pendingItems={pendingItems}
            onSubmitReport={handleSubmitCitizenReport}
            meshMessages={meshMessages}
            onSendMesh={handleSendMesh}
            onSimulateAlert={() => triggerAlert(3, 'Simulador Móvil')}
            onClearAlert={() => clearAlert('Simulador Móvil')}
            demoProgress={demoProgress}
            onDemoEvent={(e) => markDemo(e)}
            onResetDemo={() => setDemoProgress(EMPTY_PROGRESS)}
          />
        ) : (
          <ComputerView
            desktopRole={desktopRole}
            onChangeDesktopRole={setDesktopRole}
            commune={currentCommune}
            onChangeCommune={setCommuneId}
            towers={currentCommune.towers}
            onToggleTowerAnomaly={handleToggleTowerAnomaly}
            alertLevel={alertLevel}
            fireSpreadFactor={fireSpreadFactor}
            layers={layers}
            onToggleLayer={handleToggleLayer}
            pendingItems={pendingItems}
            onValidateDispatch={handleValidateDispatch}
            onDiscardPending={handleDiscardPending}
            auditLog={auditLog}
            onToggleAssignStation={handleToggleAssignStation}
            onActivateEvacuation={() => triggerAlert(3, 'Autoridad SENAPRED')}
            onMarkControlled={() => clearAlert('Autoridad SENAPRED')}
            onSaveInspection={handleSaveInspection}
            language={language}
            onChangeLanguage={setLanguage}
            theme={theme}
            onChangeTheme={setTheme}
            activeCitizenUser={user}
          />
        )}
      </main>
    </div>
  );
}
