import React, { useState } from 'react';
import {
  AlertTriangle,
  BellOff,
  BellRing,
  Camera,
  CheckCircle2,
  Compass,
  Flame,
  Home,
  LogOut,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  Phone,
  Radio,
  Send,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Wifi,
  WifiOff,
  BookOpen,
} from 'lucide-react';
import { COMMUNE_LIST } from '../data/communes';
import { TRANSLATIONS } from '../data/i18n';
import {
  AlertLevel,
  CitizenRole,
  CommuneData,
  CommuneId,
  Language,
  MapLayerVisibility,
  MeshMessage,
  PendingValidationItem,
  RiskConditions,
  ThemeMode,
  ThermalTower,
  UserProfile,
} from '../types/vida';
import { CommuneMap } from './CommuneMap';
import {
  REGISTRATION_ERROR_TEXT,
  buildProfile,
  validateRegistration,
} from '../domain/registration';
import { GuidePictograms } from './GuidePictograms';
import { RoleActionsCard } from './RoleActionsCard';
import { AcceptanceChecklist } from './AcceptanceChecklist';
import { DemoEvent, DemoProgress } from '../domain/acceptance';
import { canDo, ROLE_LABEL } from '../domain/roles';
import {
  isRule303030,
  remainingMeters as calcRemainingMeters,
  shouldShowCriticalAlert,
  vehicleEtaMinutes,
  familySafeMessage,
  familyShareLinks,
} from '../domain/emergency';

type PhoneTab = 'home' | 'map' | 'guide' | 'report' | 'settings';

interface PhoneViewProps {
  user: UserProfile | null;
  onLogin: (profile: UserProfile) => void;
  onLogout: () => void;
  onUpdateUser: (patch: Partial<UserProfile>) => void;
  commune: CommuneData;
  towers: ThermalTower[];
  alertLevel: AlertLevel;
  alertSince: string;
  fireSpreadFactor: number;
  alertDismissed: boolean;
  onDismissAlert: () => void;
  onReopenAlert: () => void;
  sirenMuted: boolean;
  onToggleSiren: () => void;
  offlineMode: boolean;
  onToggleOffline: () => void;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  theme: ThemeMode;
  onChangeTheme: (t: ThemeMode) => void;
  onChangeCommune: (c: CommuneId) => void;
  layers: MapLayerVisibility;
  onToggleLayer: (key: keyof MapLayerVisibility) => void;
  pendingItems: PendingValidationItem[];
  onSubmitReport: (azimuthDeg: number, note: string, hasPhoto: boolean) => void;
  meshMessages: MeshMessage[];
  onSendMesh: (statusType: 'safe' | 'blocked' | 'help', customText?: string) => void;
  onSimulateAlert: () => void;
  onClearAlert: () => void;
  demoProgress: DemoProgress;
  onDemoEvent: (event: DemoEvent) => void;
  onResetDemo: () => void;
}

export const PhoneView: React.FC<PhoneViewProps> = ({
  user,
  onLogin,
  onLogout,
  onUpdateUser,
  commune,
  towers,
  alertLevel,
  alertSince,
  fireSpreadFactor,
  alertDismissed,
  onDismissAlert,
  onReopenAlert,
  sirenMuted,
  onToggleSiren,
  offlineMode,
  onToggleOffline,
  language,
  onChangeLanguage,
  theme,
  onChangeTheme,
  onChangeCommune,
  layers,
  onToggleLayer,
  pendingItems,
  onSubmitReport,
  meshMessages,
  onSendMesh,
  onSimulateAlert,
  onClearAlert,
  demoProgress,
  onDemoEvent,
  onResetDemo,
}) => {
  const t = TRANSLATIONS[language];
  const [activeTab, setActiveTab] = useState<PhoneTab>('home');
  const [phoneExpanded, setPhoneExpanded] = useState(false);

  // Auth form state
  const [authRole, setAuthRole] = useState<CitizenRole>('resident');
  const [name, setName] = useState('Camila Rojas');
  const [rut, setRut] = useState('18.765.432-7');
  const [email, setEmail] = useState('john.smith@mail.com');
  const [stayUntil, setStayUntil] = useState('2026-12-31');
  const [password, setPassword] = useState('Vida2026!');
  const [selectedCommune, setSelectedCommune] = useState<CommuneId>(commune.key);
  const [risk, setRisk] = useState<RiskConditions>({
    reducedMobility: false,
    elderly: true,
    pets: false,
  });
  const [authError, setAuthError] = useState('');

  // Onboarding tutorial state
  const [tutorialIdx, setTutorialIdx] = useState(0);

  // Map evacuation step state
  const [escapeStepIdx, setEscapeStepIdx] = useState(0);
  const [arrivedSafe, setArrivedSafe] = useState(false);
  const [mapFullscreen, setMapFullscreen] = useState(false);

  // Citizen Report form state
  const [azimuthDeg, setAzimuthDeg] = useState(45);
  const [reportNote, setReportNote] = useState('');
  const [hasPhoto, setHasPhoto] = useState(false);
  const [reportToast, setReportToast] = useState('');

  // Emergency call dialer modal
  const [dialNumber, setDialNumber] = useState<{ num: string; label: string } | null>(null);

  // Navegación y llamadas registran eventos para el panel de criterios de aceptación
  const goTab = (tab: PhoneTab) => {
    setActiveTab(tab);
    if (tab === 'map') onDemoEvent('route_viewed');
    if (tab === 'guide') onDemoEvent('guide_opened');
  };
  const openDialer = (em: { num: string; label: string }) => {
    setDialNumber(em);
    onDemoEvent('emergency_call');
  };

  const is303030 = isRule303030(commune.weather);

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const form = {
      role: authRole,
      name,
      rut,
      email,
      password,
      commune: selectedCommune,
      riskConditions: risk,
      stayUntil,
    };
    const error = validateRegistration(form);
    if (error) {
      setAuthError(REGISTRATION_ERROR_TEXT[error][language]);
      return;
    }
    setAuthError('');
    onChangeCommune(selectedCommune);
    onLogin(buildProfile(form));
  };

  const handleQuickDemo = (role: 'resident' | 'visitor') => {
    const demoCommune: CommuneId = role === 'resident' ? 'valparaiso' : 'pucon';
    setSelectedCommune(demoCommune);
    onChangeCommune(demoCommune);
    onLogin(
      role === 'resident'
        ? {
            name: 'Camila Rojas',
            rut: '18.765.432-7',
            role: 'resident',
            authMethod: 'claveunica',
            commune: demoCommune,
            riskConditions: { reducedMobility: false, elderly: true, pets: true },
            tutorialCompleted: true,
            certified: false,
          }
        : {
            name: 'John Smith',
            email: 'john.smith@mail.com',
            role: 'visitor',
            authMethod: 'email',
            commune: demoCommune,
            riskConditions: { reducedMobility: false, elderly: false, pets: false },
            stayUntil: '2026-12-31',
            tutorialCompleted: true,
            certified: false,
          }
    );
    setActiveTab('home');
  };

  const handleSendCitizenReport = (e: React.FormEvent) => {
    e.preventDefault();
    const note =
      reportNote.trim() ||
      (language === 'es'
        ? `Columna de humo visible hacia azimut ${azimuthDeg}°`
        : `Visible smoke plume toward azimuth ${azimuthDeg}°`);
    onSubmitReport(azimuthDeg, note, hasPhoto);
    setReportNote('');
    setHasPhoto(false);
    const isVisitor = user?.role === 'visitor';
    setReportToast(
      language === 'es'
        ? `Reporte registrado en ${commune.name}${isVisitor ? ' como NO VERIFICADO (cuenta visitante)' : ''}. Si hay peligro, llama al 132.`
        : `Report logged in ${commune.name}${isVisitor ? ' as UNVERIFIED (visitor account)' : ''}. If in danger, call 132.`
    );
    window.setTimeout(() => setReportToast(''), 4500);
  };

  const remainingMeters = calcRemainingMeters(commune.escapeSteps, escapeStepIdx);
  const vehicleEtaMin = vehicleEtaMinutes(remainingMeters);

  const showCriticalOverlay = shouldShowCriticalAlert(user, alertLevel, alertDismissed);

  const TUTORIAL_SLIDES = [
    {
      titleEs: 'Alertamiento sin internet (SAE + FM/RDS)',
      titleEn: 'Offline-Resilient Alerts (SAE + FM/RDS)',
      bodyEs:
        'Ante un incendio Nivel 3 cercano, V.I.D.A. activa alerta crítica de pantalla completa y sirena sonora incluso sin red móvil o Wi-Fi.',
      bodyEn:
        'When a Level 3 wildfire threatens your area, V.I.D.A. triggers a full-screen critical alert and siren even without cellular data.',
    },
    {
      titleEs: 'Mapa vectorial offline y ruta guiada',
      titleEn: 'Offline Vector Map & Guided Escape',
      bodyEs:
        'Tu comuna ya tiene el mapa pre-descargado con torres térmicas, cuarteles de Bomberos y rutas dinámicas hacia Zonas Seguras.',
      bodyEn:
        'Your commune map is pre-cached with thermal towers, fire stations, and dynamic escape routes to Safe Zones.',
    },
    user?.role === 'visitor'
      ? {
          titleEs: 'Si ves humo, llama',
          titleEn: 'If you see smoke, call',
          bodyEs:
            'Como visitante, avisa llamando al 130 (CONAF) o al 132 (Bomberos) desde Inicio. El reporte con azimut queda para residentes verificados.',
          bodyEn:
            'As a visitor, report by calling 130 (CONAF) or 132 (Fire Dept.) from Home. Bearing reports are for verified residents.',
        }
      : {
          titleEs: 'Reporte rápido de humo',
          titleEn: 'Rapid smoke reporting',
          bodyEs:
            'Como residente, reporta humo indicando la dirección visual (azimut) y una foto. El operador lo valida antes de alertar.',
          bodyEn:
            'As a resident, report smoke with its visual bearing (azimuth) and a photo. The operator validates it before alerting.',
        },
  ];

  // Inner phone viewport content
  const phoneScreenContent = (
    <div className="relative flex flex-col w-full h-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden">
      {/* Persistent Phone Top App Bar */}
      <div className="shrink-0 bg-[#113224] text-white px-3.5 py-2.5 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-sm font-bold tracking-tight leading-none">V.I.D.A.</div>
          <div className="text-[11px] text-emerald-100/90 truncate mt-0.5 flex items-center gap-1.5">
            {user ? (
              <>
                <span
                  data-testid="role-badge"
                  className={`px-1.5 py-px rounded text-[10px] font-bold uppercase tracking-wide ${
                    user.role === 'resident' ? 'bg-[#0F69B4] text-white' : 'bg-violet-600 text-white'
                  }`}
                >
                  {ROLE_LABEL[user.role][language]}
                </span>
                <span className="truncate">{user.name}</span>
              </>
            ) : language === 'es' ? (
              'Acceso ciudadano'
            ) : (
              'Citizen access'
            )}
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleOffline}
            className={`px-2 py-1 rounded text-[11px] font-semibold flex items-center gap-1 transition-colors ${
              offlineMode
                ? 'bg-amber-500 text-slate-950'
                : 'bg-emerald-700/90 text-white hover:bg-emerald-700'
            }`}
            title={offlineMode ? t.offline : t.online}
          >
            {offlineMode ? <WifiOff className="w-3 h-3" /> : <Wifi className="w-3 h-3" />}
            <span>{offlineMode ? 'Offline' : t.online}</span>
          </button>
          {user && (
            <button
              type="button"
              onClick={onLogout}
              className="px-2 py-1 rounded bg-white/15 hover:bg-white/25 text-[11px] font-medium transition-colors"
              aria-label={t.logout}
            >
              {t.logout}
            </button>
          )}
        </div>
      </div>

      {/* Screen Body */}
      <div className="flex-1 overflow-y-auto vida-scroll p-3.5 space-y-3.5">
        {!user ? (
          /* HU-01: Auth & Risk Profile */
          <form onSubmit={handleAuthSubmit} className="space-y-3.5">
            <div className="space-y-1 pt-1">
              <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                {t.welcomeTitle}
              </h2>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {t.welcomeSubtitle}
              </p>
            </div>

            {/* Role Toggle */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-200/80 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setAuthRole('resident')}
                className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors min-h-[40px] ${
                  authRole === 'resident'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {t.authResident}
              </button>
              <button
                type="button"
                onClick={() => setAuthRole('visitor')}
                className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors min-h-[40px] ${
                  authRole === 'visitor'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {t.authVisitor}
              </button>
            </div>

            <div className="space-y-2.5">
              <div>
                <label htmlFor="reg-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t.fullName}
                </label>
                <input
                  id="reg-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              {authRole === 'resident' ? (
                <div>
                  <label htmlFor="reg-rut" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {t.rut}
                  </label>
                  <input
                    id="reg-rut"
                    type="text"
                    value={rut}
                    onChange={(e) => setRut(e.target.value)}
                    placeholder="18.765.432-7"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#0F69B4]"
                  />
                </div>
              ) : (
                <>
                  <div>
                    <label htmlFor="reg-email" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      {t.email}
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    />
                  </div>
                  <div>
                    <label htmlFor="reg-stay" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      {language === 'es' ? 'Mi estadía termina el' : 'My stay ends on'}
                    </label>
                    <input
                      id="reg-stay"
                      type="date"
                      value={stayUntil}
                      onChange={(e) => setStayUntil(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    />
                  </div>
                </>
              )}

              <div>
                <label htmlFor="reg-pass" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {authRole === 'resident' ? t.claveUnicaPass : t.password}
                </label>
                <input
                  id="reg-pass"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <div>
                <label htmlFor="reg-commune" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t.commune}
                </label>
                <select
                  id="reg-commune"
                  value={selectedCommune}
                  onChange={(e) => setSelectedCommune(e.target.value as CommuneId)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                >
                  {COMMUNE_LIST.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.name} ({c.region})
                    </option>
                  ))}
                </select>
              </div>

              {authRole === 'resident' && (
              <div className="pt-1 space-y-1.5" data-testid="household-conditions">
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t.riskProfileLabel}
                </span>
                {(
                  [
                    { key: 'reducedMobility', label: t.reducedMobility },
                    { key: 'elderly', label: t.elderly },
                    { key: 'pets', label: t.pets },
                  ] as const
                ).map((item) => (
                  <label
                    key={item.key}
                    className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer py-0.5"
                  >
                    <input
                      type="checkbox"
                      checked={risk[item.key]}
                      onChange={(e) =>
                        setRisk((prev) => ({ ...prev, [item.key]: e.target.checked }))
                      }
                      className="w-4 h-4 rounded text-emerald-700"
                    />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
              )}
            </div>

            {authError && (
              <p className="text-xs font-medium text-red-600 dark:text-red-400">{authError}</p>
            )}

            <button
              type="submit"
              className={`w-full py-2.5 px-4 rounded-xl text-white text-sm font-semibold transition-colors min-h-[44px] ${
                authRole === 'resident'
                  ? 'bg-[#0F69B4] hover:bg-[#0C5593]'
                  : 'bg-[#113224] hover:bg-[#184733]'
              }`}
            >
              {authRole === 'resident' ? t.enterClaveUnica : t.enterApp}
            </button>

            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 text-center">
                {t.quickDemo}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickDemo('resident')}
                  className="py-2 px-2 rounded-xl border border-[#0F69B4]/40 hover:bg-sky-50 dark:hover:bg-slate-800 text-xs font-semibold text-[#0F69B4] dark:text-sky-300 transition-colors min-h-[40px]"
                >
                  {language === 'es' ? 'Demo Residente' : 'Resident demo'}
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('visitor')}
                  className="py-2 px-2 rounded-xl border border-violet-400/60 hover:bg-violet-50 dark:hover:bg-slate-800 text-xs font-semibold text-violet-700 dark:text-violet-300 transition-colors min-h-[40px]"
                >
                  {language === 'es' ? 'Demo Visitante' : 'Visitor demo'}
                </button>
              </div>
            </div>
          </form>
        ) : !user.tutorialCompleted ? (
          /* RF-02: Mandatory Non-Skippable Onboarding Tutorial */
          <div className="flex flex-col justify-between min-h-full py-2 space-y-4">
            <div className="space-y-4">
              <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                {t.tutorialTitle} · {t.tutorialStep} {tutorialIdx + 1} / {TUTORIAL_SLIDES.length}
              </div>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
                <div className="w-11 h-11 rounded-xl bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-800 dark:text-emerald-300">
                  {tutorialIdx === 0 ? (
                    <ShieldAlert className="w-6 h-6" />
                  ) : tutorialIdx === 1 ? (
                    <MapIcon className="w-6 h-6" />
                  ) : (
                    <Radio className="w-6 h-6" />
                  )}
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {language === 'es'
                    ? TUTORIAL_SLIDES[tutorialIdx].titleEs
                    : TUTORIAL_SLIDES[tutorialIdx].titleEn}
                </h3>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {language === 'es'
                    ? TUTORIAL_SLIDES[tutorialIdx].bodyEs
                    : TUTORIAL_SLIDES[tutorialIdx].bodyEn}
                </p>
              </div>
              <div className="flex items-center justify-center gap-1.5">
                {TUTORIAL_SLIDES.map((_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 rounded-full transition-all ${
                      i === tutorialIdx
                        ? 'w-6 bg-emerald-700 dark:bg-emerald-400'
                        : 'w-2 bg-slate-300 dark:bg-slate-700'
                    }`}
                  />
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (tutorialIdx < TUTORIAL_SLIDES.length - 1) {
                  setTutorialIdx((i) => i + 1);
                } else {
                  onUpdateUser({ tutorialCompleted: true });
                }
              }}
              className="w-full py-3 px-4 rounded-xl bg-[#113224] hover:bg-[#184733] text-white text-sm font-semibold transition-colors min-h-[44px]"
            >
              {tutorialIdx < TUTORIAL_SLIDES.length - 1 ? t.next : t.finishTutorial}
            </button>
          </div>
        ) : (
          /* Authenticated Citizen Workspace */
          <>
            {activeTab === 'home' && (
              <div className="space-y-3.5">
                {/* Commune & Live Alert Status */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      {commune.name}
                    </h2>
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                      {commune.id} · {offlineMode ? 'SAE' : 'GPS Activo'}
                    </span>
                  </div>

                  {alertLevel === 0 ? (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-700 text-white text-xs font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{t.noActiveFires}</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-red-600 text-white">
                      <div className="flex items-center gap-2 min-w-0">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span className="text-xs font-bold truncate">
                          {t.fireLevelIn} {alertLevel} · {t.activeAlertBanner}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => (alertLevel === 3 ? onReopenAlert() : goTab('map'))}
                        className="shrink-0 px-2.5 py-1 rounded bg-white text-red-700 text-[11px] font-bold"
                      >
                        {language === 'es' ? 'Ver' : 'View'}
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => goTab('report')}
                    className="w-full py-2.5 px-3 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors min-h-[44px]"
                  >
                    <Flame className="w-4 h-4" />
                    <span>{t.reportSmokeBtn}</span>
                  </button>
                </div>

                {canDo(user.role, 'stay_info') && (
                  <section
                    data-testid="visitor-stay"
                    className="rounded-xl border border-violet-200 dark:border-violet-900/60 bg-violet-50/70 dark:bg-violet-950/30 p-3.5 space-y-2"
                  >
                    <h3 className="text-xs font-bold text-violet-900 dark:text-violet-200">
                      {language === 'es' ? 'Mi estadía' : 'My stay'}
                    </h3>
                    <dl className="text-xs space-y-1 text-slate-700 dark:text-slate-300">
                      <div className="flex justify-between gap-2">
                        <dt>{language === 'es' ? 'Comuna visitada' : 'Visited commune'}</dt>
                        <dd className="font-semibold">{commune.name}</dd>
                      </div>
                      {user.stayUntil && (
                        <div className="flex justify-between gap-2">
                          <dt>{language === 'es' ? 'Hasta' : 'Until'}</dt>
                          <dd className="font-mono font-semibold">{user.stayUntil}</dd>
                        </div>
                      )}
                      <div className="flex justify-between gap-2">
                        <dt>{language === 'es' ? 'Mapa offline' : 'Offline map'}</dt>
                        <dd className="font-semibold text-emerald-700 dark:text-emerald-400">
                          {language === 'es' ? 'Descargado ✓' : 'Downloaded ✓'}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt>{language === 'es' ? 'Zona segura' : 'Safe zone'}</dt>
                        <dd className="font-semibold text-right">{commune.safeZones[0]?.label}</dd>
                      </div>
                    </dl>
                    {language === 'es' && (
                      <button
                        type="button"
                        onClick={() => onChangeLanguage('en')}
                        className="text-[11px] font-semibold text-violet-800 dark:text-violet-300 underline"
                      >
                        Switch to English
                      </button>
                    )}
                  </section>
                )}

                {canDo(user.role, 'household_conditions') && (
                  <section
                    data-testid="household-summary"
                    className="rounded-xl border border-sky-200 dark:border-sky-900/60 bg-sky-50/70 dark:bg-sky-950/30 p-3.5 space-y-1.5"
                  >
                    <h3 className="text-xs font-bold text-sky-900 dark:text-sky-200">
                      {language === 'es' ? 'Mi hogar (informado a Bomberos)' : 'My household (shared with firefighters)'}
                    </h3>
                    <p className="text-xs text-slate-700 dark:text-slate-300">
                      {[
                        user.riskConditions.reducedMobility && t.reducedMobility,
                        user.riskConditions.elderly && t.elderly,
                        user.riskConditions.pets && t.pets,
                      ]
                        .filter(Boolean)
                        .join(' · ') ||
                        (language === 'es' ? 'Sin condiciones críticas registradas' : 'No critical conditions registered')}
                    </p>
                  </section>
                )}

                <RoleActionsCard role={user.role} language={language} />

                {/* Weather 30-30-30 Rule */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {t.weatherTitle}
                    </h3>
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      {commune.weather.windDir}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-2 text-center">
                      <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                        {commune.weather.tempC} °C
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {t.temperature}
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-2 text-center">
                      <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                        {commune.weather.humidityPct} %
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {t.humidity}
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-2 text-center">
                      <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                        {commune.weather.windKmh} km/h
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {t.wind}
                      </div>
                    </div>
                  </div>

                  <div
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold ${
                      is303030
                        ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300'
                        : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-300'
                    }`}
                  >
                    <span>{is303030 ? t.critical303030 : t.nominalWeather}</span>
                  </div>
                </div>

                {/* Fire Stations & Direct Emergency Calls */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-2.5">
                  <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    {t.firefightersTitle}
                  </h3>
                  <div className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                    {commune.fireStations.map((fs) => (
                      <div
                        key={fs.id}
                        className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800 last:border-0"
                      >
                        <span className="font-medium truncate">
                          {fs.id} · {fs.name}
                        </span>
                        <span className="font-mono text-slate-600 dark:text-slate-400 shrink-0 tabular-nums">
                          {fs.etaMinutes} {t.min}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {[
                      { num: '130', label: 'CONAF' },
                      { num: '131', label: 'SAMU' },
                      { num: '132', label: language === 'es' ? 'Bomberos' : 'Fire Dept' },
                      { num: '133', label: 'Carabineros' },
                    ].map((em) => (
                      <button
                        key={em.num}
                        type="button"
                        onClick={() => openDialer(em)}
                        className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors min-h-[42px]"
                      >
                        <Phone className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                        <span className="font-mono">{em.num}</span>
                        <span>{em.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'map' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    {commune.name}
                  </h2>
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    {offlineMode ? 'Vector Offline' : 'Live Telemetry'}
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
                  activeStepIndex={escapeStepIdx}
                  pendingItems={pendingItems}
                  compact={!mapFullscreen}
                  isFullscreen={mapFullscreen}
                  onFullscreenToggle={() => setMapFullscreen((v) => !v)}
                />

                {/* Guided Escape Route HUD (HU-03) */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-2.5">
                  {arrivedSafe ? (
                    <div className="space-y-2 text-center py-2">
                      <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        {t.safeConfirmedTitle}
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {t.safeConfirmedBody}
                      </p>
                      {(() => {
                        const msg = familySafeMessage({
                          name: user.name,
                          commune,
                          time: new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hour12: false }),
                          language,
                        });
                        const links = familyShareLinks(msg);
                        return (
                          <div className="space-y-2 pt-1" data-testid="family-notice">
                            <p className="text-[11px] text-left rounded-lg bg-slate-50 dark:bg-slate-800/70 p-2 text-slate-700 dark:text-slate-300">
                              {msg}
                            </p>
                            <div className="grid grid-cols-2 gap-2">
                              <a
                                href={links.whatsapp}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => onDemoEvent('family_notified')}
                                className="py-2.5 px-2 rounded-xl bg-[#1F8F4E] hover:bg-[#187A42] text-white text-xs font-semibold min-h-[44px] flex items-center justify-center"
                              >
                                {language === 'es' ? 'Avisar por WhatsApp' : 'Notify via WhatsApp'}
                              </a>
                              <a
                                href={links.sms}
                                onClick={() => onDemoEvent('family_notified')}
                                className="py-2.5 px-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 min-h-[44px] flex items-center justify-center"
                              >
                                {language === 'es' ? 'Avisar por SMS' : 'Notify via SMS'}
                              </a>
                            </div>
                          </div>
                        );
                      })()}
                      <button
                        type="button"
                        onClick={() => {
                          setArrivedSafe(false);
                          setEscapeStepIdx(0);
                        }}
                        className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 underline"
                      >
                        {language === 'es' ? 'Reiniciar ruta guiada' : 'Reset guided route'}
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/70">
                          <div className="text-slate-500 dark:text-slate-400">
                            {t.remainingDist}
                          </div>
                          <div className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                            {(remainingMeters / 1000).toFixed(2)} km
                          </div>
                        </div>
                        <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/70">
                          <div className="text-slate-500 dark:text-slate-400">{t.vehicleEta}</div>
                          <div className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                            {vehicleEtaMin} {t.min}
                          </div>
                        </div>
                      </div>

                      <div className="text-xs space-y-1">
                        <div className="font-semibold text-emerald-700 dark:text-emerald-400">
                          {language === 'es'
                            ? `Paso ${escapeStepIdx + 1} de ${commune.escapeSteps.length}`
                            : `Step ${escapeStepIdx + 1} of ${commune.escapeSteps.length}`}
                        </div>
                        <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                          {language === 'es'
                            ? commune.escapeSteps[escapeStepIdx]?.instructionEs
                            : commune.escapeSteps[escapeStepIdx]?.instructionEn}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {escapeStepIdx < commune.escapeSteps.length - 1 ? (
                          <button
                            type="button"
                            onClick={() => setEscapeStepIdx((i) => i + 1)}
                            className="flex-1 py-2.5 px-3 rounded-xl bg-[#113224] hover:bg-[#184733] text-white text-xs font-semibold transition-colors min-h-[44px]"
                          >
                            {t.nextStep}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setArrivedSafe(true);
                              onDemoEvent('safe_confirmed');
                            }}
                            className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold transition-colors min-h-[44px]"
                          >
                            {t.imSafeBtn}
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'guide' && (
              <div className="space-y-3.5">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {t.guideTitle}
                </h2>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { num: '131', label: 'SAMU' },
                    { num: '132', label: 'Bomberos' },
                    { num: '133', label: 'Carab.' },
                  ].map((em) => (
                    <button
                      key={em.num}
                      type="button"
                      onClick={() => openDialer(em)}
                      className="py-2 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold flex items-center justify-center gap-1 min-h-[40px]"
                    >
                      <Phone className="w-3 h-3 text-red-600" />
                      <span className="font-mono">{em.num}</span>
                    </button>
                  ))}
                </div>
                <GuidePictograms
                  language={language}
                  certified={user.certified}
                  onCertify={() => onUpdateUser({ certified: true })}
                />
              </div>
            )}

            {activeTab === 'report' && canDo(user.role, 'report_smoke') && (
              <div className="space-y-4">
                {reportToast && (
                  <div className="p-3 rounded-xl bg-[#113224] text-white text-xs font-medium">
                    {reportToast}
                  </div>
                )}

                {user.role === 'visitor' && (
                  <div
                    data-testid="unverified-notice"
                    className="p-3 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-xs text-amber-900 dark:text-amber-200"
                  >
                    {language === 'es'
                      ? 'Usas una cuenta de visitante: tu reporte llegará marcado como NO VERIFICADO y el operador lo revisará antes de alertar. Si ves fuego cerca, llama también al 130 (CONAF).'
                      : 'You use a visitor account: your report will arrive marked UNVERIFIED and the operator will check it before alerting. If you see fire nearby, also call 130 (CONAF).'}
                  </div>
                )}

                {/* Citizen Georeferenced Smoke/Fire Report (HU-04) */}
                <form
                  onSubmit={handleSendCitizenReport}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {t.reportFormTitle}
                    </h3>
                    <span className="text-[11px] font-mono text-slate-500">
                      {commune.coords}
                    </span>
                  </div>

                  {/* Azimuth Compass Slider */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                        <Compass className="w-3.5 h-3.5 text-amber-600" />
                        {t.azimuthLabel}
                      </span>
                      <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                        {azimuthDeg}°
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={359}
                      value={azimuthDeg}
                      onChange={(e) => setAzimuthDeg(Number(e.target.value))}
                      className="w-full accent-amber-600"
                    />
                  </div>

                  <textarea
                    rows={2}
                    value={reportNote}
                    onChange={(e) => setReportNote(e.target.value)}
                    placeholder={
                      language === 'es'
                        ? 'Describe columna de humo o foco visible...'
                        : 'Describe visible smoke plume or fire...'
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-amber-600"
                  />

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setHasPhoto((v) => !v)}
                      className={`px-3 py-2 rounded-lg border text-xs font-medium flex items-center gap-1.5 min-h-[40px] ${
                        hasPhoto
                          ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                          : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>{hasPhoto ? t.photoAttached : t.attachPhoto}</span>
                    </button>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 px-3 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors min-h-[44px]"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{t.sendReport}</span>
                  </button>
                </form>

                {/* HU-07 (Bluetooth Mesh) se retiró del MVP: aquí se explica por qué no es viable todavía */}
                <section
                  data-testid="hu07-not-viable"
                  className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-3.5 space-y-2"
                >
                  <span className="inline-block px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-mono font-semibold text-slate-600 dark:text-slate-400">
                    HU-07 · {language === 'es' ? 'fuera del MVP' : 'not in the MVP'}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Radio className="w-4 h-4 text-slate-500" />
                    <span>{language === 'es' ? 'Red vecinal por Bluetooth' : 'Bluetooth neighbor network'}</span>
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {language === 'es'
                      ? 'Aún no es viable: una app web no puede enviar mensajes por Bluetooth de un teléfono a otro. Para hacerlo se necesita una app nativa de Android, que queda para un próximo Sprint. Mientras tanto, la alerta ya llega sin internet por Cell Broadcast (SAE).'
                      : 'Not viable yet: a web app cannot send Bluetooth messages from phone to phone. It needs a native Android app, planned for a later Sprint. Meanwhile, the alert already arrives without internet through Cell Broadcast.'}
                  </p>
                </section>
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-3.5">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.commune}
                    </label>
                    <select
                      value={commune.key}
                      onChange={(e) => {
                        const c = e.target.value as CommuneId;
                        onChangeCommune(c);
                        onUpdateUser({ commune: c });
                        onDemoEvent('commune_changed');
                        setEscapeStepIdx(0);
                        setArrivedSafe(false);
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium"
                    >
                      {COMMUNE_LIST.map((c) => (
                        <option key={c.key} value={c.key}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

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
                          className={`py-1.5 rounded-md text-xs font-semibold transition-colors min-h-[38px] ${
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
                          className={`py-1.5 rounded-md text-xs font-semibold transition-colors min-h-[38px] ${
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

                  <label className="flex items-center justify-between gap-3 pt-1 cursor-pointer">
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      {t.settingsOfflineSim}
                    </span>
                    <input
                      type="checkbox"
                      checked={offlineMode}
                      onChange={onToggleOffline}
                      className="w-4 h-4 rounded text-amber-600"
                    />
                  </label>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setTutorialIdx(0);
                    onUpdateUser({ tutorialCompleted: false });
                  }}
                  className="w-full py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 min-h-[44px]"
                >
                  {t.replayTutorial}
                </button>

                <button
                  type="button"
                  onClick={onLogout}
                  className="w-full py-2.5 px-3 rounded-xl border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-400 text-xs font-semibold flex items-center justify-center gap-1.5 min-h-[44px]"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t.logout}</span>
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Bottom Tab Navigation (Only when authenticated & tutorial completed) */}
      {user && user.tutorialCompleted && (
        <nav
          aria-label="Navegación móvil"
          className={`shrink-0 grid ${canDo(user.role, 'report_smoke') ? 'grid-cols-5' : 'grid-cols-4'} border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md`}
        >
          {(
            [
              { id: 'home', label: t.tabHome, Icon: Home },
              { id: 'map', label: t.tabMap, Icon: MapIcon },
              { id: 'guide', label: t.tabGuide, Icon: BookOpen },
              { id: 'report', label: t.tabReport, Icon: Flame },
              { id: 'settings', label: t.tabSettings, Icon: Settings },
            ] as const
          )
            .filter(({ id }) => id !== 'report' || canDo(user.role, 'report_smoke'))
            .map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => goTab(id)}
                className={`flex flex-col items-center justify-center py-2 min-h-[52px] transition-colors ${
                  active
                    ? 'text-[#113224] dark:text-emerald-400 font-bold'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[10px] mt-1 tracking-tight whitespace-nowrap">{label}</span>
              </button>
            );
          })}
        </nav>
      )}

      {/* HU-02: Critical Level 3 Full-Screen Alert Overlay */}
      {showCriticalOverlay && (
        <div className="absolute inset-0 z-30 bg-[#B91C1C] text-white flex flex-col justify-between p-5">
          <div className="space-y-4 pt-3 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/15 mx-auto">
              <Flame className="w-7 h-7 text-amber-300" />
            </div>
            <div className="space-y-1">
              <h2 className="text-2xl font-extrabold tracking-tight">{t.evacuateNow}</h2>
              <p className="text-xs font-medium text-red-100">
                {t.fireLevelIn} 3 {t.inCommune} {commune.name}
                {offlineMode ? ' · Cell Broadcast (SAE)' : ''}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <div className="rounded-xl bg-black/25 p-2.5">
                <div className="text-sm font-bold font-mono tabular-nums">2,37 km</div>
                <div className="text-[10px] text-red-100 mt-0.5">{t.distanceToFire}</div>
              </div>
              <div className="rounded-xl bg-black/25 p-2.5">
                <div className="text-sm font-bold font-mono tabular-nums">35 min</div>
                <div className="text-[10px] text-red-100 mt-0.5">{t.fireEta}</div>
              </div>
              <div className="rounded-xl bg-black/25 p-2.5">
                <div className="text-sm font-bold font-mono tabular-nums">{alertSince}</div>
                <div className="text-[10px] text-red-100 mt-0.5">{t.since}</div>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pb-2">
            <button
              type="button"
              onClick={() => {
                onDismissAlert();
                goTab('map');
              }}
              className="w-full py-3 px-4 rounded-xl bg-white text-red-800 font-bold text-xs flex items-center justify-center gap-2 shadow-sm min-h-[44px]"
            >
              <MapIcon className="w-4 h-4" />
              <span>{t.viewEscapeRoute}</span>
            </button>
            <button
              type="button"
              onClick={() => openDialer({ num: '132', label: 'Bomberos' })}
              className="w-full py-3 px-4 rounded-xl bg-white text-slate-900 font-bold text-xs flex items-center justify-center gap-2 min-h-[44px]"
            >
              <Phone className="w-4 h-4 text-red-700" />
              <span>{t.callFirefighters}</span>
            </button>
            <button
              type="button"
              onClick={onToggleSiren}
              className="w-full py-2.5 px-4 rounded-xl bg-white/95 text-slate-900 font-semibold text-xs flex items-center justify-center gap-2 min-h-[42px]"
            >
              {sirenMuted ? <BellRing className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
              <span>{sirenMuted ? t.unmuteSiren : t.muteSiren}</span>
            </button>
            <button
              type="button"
              onClick={onDismissAlert}
              className="w-full py-2.5 px-4 rounded-xl bg-black/25 hover:bg-black/35 text-white font-semibold text-xs min-h-[42px]"
            >
              {t.understood}
            </button>
          </div>
        </div>
      )}

      {/* Safe Dialer Modal */}
      {dialNumber && (
        <div className="absolute inset-0 z-40 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-4 space-y-3">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {language === 'es' ? 'Llamada de emergencia directa' : 'Direct emergency call'}
            </div>
            <div className="text-lg font-bold text-slate-900 dark:text-white font-mono">
              {dialNumber.num} · {dialNumber.label}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {language === 'es'
                ? `Conectando con central ${dialNumber.label} (${commune.name}). Ubicación GPS lista para compartir.`
                : `Connecting to ${dialNumber.label} dispatch (${commune.name}). GPS coordinates ready.`}
            </p>
            <div className="flex items-center gap-2">
              <a
                href={`tel:${dialNumber.num}`}
                onClick={() => setDialNumber(null)}
                className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-700 text-white text-xs font-semibold text-center min-h-[42px] flex items-center justify-center"
              >
                {language === 'es' ? `Marcar ${dialNumber.num}` : `Dial ${dialNumber.num}`}
              </a>
              <button
                type="button"
                onClick={() => setDialNumber(null)}
                className="py-2.5 px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold min-h-[42px]"
              >
                {language === 'es' ? 'Cerrar' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="w-full max-w-[1360px] mx-auto px-4 sm:px-6 py-4 sm:py-6">
      <div
        className={`flex flex-col lg:flex-row items-center lg:items-start justify-center gap-8 ${
          phoneExpanded ? 'lg:justify-center' : ''
        }`}
      >
        {/* Phone Device Frame (Full width on mobile, realistic smartphone frame on desktop) */}
        <div
          className={`relative w-full transition-all ${
            phoneExpanded
              ? 'max-w-[520px] h-[82vh]'
              : 'max-w-[398px] h-[720px] sm:h-[750px]'
          } rounded-[28px] sm:rounded-[36px] border-[6px] border-slate-900 dark:border-slate-700 bg-slate-900 shadow-2xl overflow-hidden flex flex-col shrink-0`}
        >
          {/* Smartphone speaker notch on desktop frame */}
          <div className="hidden sm:flex items-center justify-center h-5 bg-slate-900 shrink-0">
            <div className="w-20 h-1.5 rounded-full bg-slate-700" />
          </div>
          <div className="flex-1 min-h-0 overflow-hidden sm:rounded-b-[28px]">
            {phoneScreenContent}
          </div>
        </div>

        {/* Desktop Companion Context Panel (Synchronization & Simulation Controls) */}
        <aside className="w-full max-w-[398px] lg:max-w-[420px] space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {language === 'es'
                  ? 'Aplicación Móvil (Residente / Visitante)'
                  : 'Mobile App (Resident / Visitor)'}
              </h2>
              <button
                type="button"
                onClick={() => setPhoneExpanded((v) => !v)}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                {phoneExpanded ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5" />
                    <span>{language === 'es' ? 'Tamaño estándar' : 'Standard size'}</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>{language === 'es' ? 'Ampliar vista' : 'Expand view'}</span>
                  </>
                )}
              </button>
            </div>

            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {language === 'es'
                ? 'Esta vista móvil comparte estado en tiempo real con la Vista Computador (NOC/SOC, Autoridad y Técnico). Cualquier reporte enviado aquí llega al operador, y cualquier alerta despachada en computador activa la sirena y ruta de escape en este teléfono.'
                : 'This mobile view shares live state with the Computer View (NOC/SOC, Authority, and Technician). Reports sent here appear in the operator queue, and alerts dispatched on desktop trigger the siren and evacuation route on this phone.'}
            </p>

            <div className="space-y-2 pt-1 border-t border-slate-100 dark:border-slate-800">
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                {language === 'es' ? 'Controles rápidos de demostración' : 'Quick demo controls'}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {alertLevel < 3 ? (
                  <button
                    type="button"
                    onClick={onSimulateAlert}
                    className="py-2.5 px-3 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-semibold transition-colors min-h-[40px]"
                  >
                    {t.simulateAlert}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onClearAlert}
                    className="py-2.5 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold transition-colors min-h-[40px]"
                  >
                    {t.stopAlert}
                  </button>
                )}

                <button
                  type="button"
                  onClick={onToggleOffline}
                  className="py-2.5 px-3 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors min-h-[40px]"
                >
                  {offlineMode
                    ? language === 'es'
                      ? 'Restaurar internet'
                      : 'Restore internet'
                    : language === 'es'
                    ? 'Simular corte de internet'
                    : 'Simulate outage'}
                </button>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-1">
              <div className="flex justify-between">
                <span>{language === 'es' ? 'Comuna activa' : 'Active commune'}</span>
                <span className="font-semibold text-slate-900 dark:text-white">{commune.name}</span>
              </div>
              <div className="flex justify-between">
                <span>{language === 'es' ? 'Reportes pendientes en NOC' : 'Pending NOC items'}</span>
                <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                  {pendingItems.filter((i) => i.commune === commune.key && i.status === 'pending').length}
                </span>
              </div>
            </div>
          </div>

          <AcceptanceChecklist progress={demoProgress} language={language} onReset={onResetDemo} />
        </aside>
      </div>
    </div>
  );
};
