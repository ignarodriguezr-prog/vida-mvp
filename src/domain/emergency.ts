import {
  AlertLevel,
  CommuneData,
  EscapeStep,
  PendingValidationItem,
  UserProfile,
} from '../types/vida';

/**
 * Lógica de emergencia del Sprint 1, separada de la interfaz:
 * HU-02 (alerta crítica), HU-03 (ruta de escape), HU-04 (reporte ciudadano)
 * y HU-05 (números de emergencia).
 */

// ---------- HU-02 · Alerta crítica ----------

/** La pantalla roja solo aparece con nivel 3, sesión iniciada y tutorial completo. */
export function shouldShowCriticalAlert(
  user: UserProfile | null,
  level: AlertLevel,
  dismissed: boolean
): boolean {
  return Boolean(user && user.tutorialCompleted && level === 3 && !dismissed);
}

/** La sirena suena en la misma condición, salvo que la persona la silencie. */
export function shouldPlaySiren(
  user: UserProfile | null,
  level: AlertLevel,
  dismissed: boolean,
  muted: boolean
): boolean {
  return shouldShowCriticalAlert(user, level, dismissed) && !muted;
}

/** Regla 30-30-30: temperatura ≥ 30 °C, humedad ≤ 30 % y viento ≥ 30 km/h. */
export function isRule303030(weather: CommuneData['weather']): boolean {
  return weather.tempC >= 30 && weather.humidityPct <= 30 && weather.windKmh >= 30;
}

// ---------- HU-03 · Ruta de escape ----------

/** Metros que faltan desde el paso actual hasta la zona segura. */
export function remainingMeters(steps: EscapeStep[], currentStep: number): number {
  return steps.slice(Math.max(0, currentStep)).reduce((acc, s) => acc + s.distanceMeters, 0);
}

/** Velocidad media de evacuación en vehículo en zona urbana congestionada (m/min). */
export const EVACUATION_SPEED_M_PER_MIN = 380;

/** Minutos estimados en vehículo (mínimo 2 min). */
export function vehicleEtaMinutes(meters: number): number {
  return Math.max(2, Math.ceil(meters / EVACUATION_SPEED_M_PER_MIN));
}

/** ¿Llegó al último paso de la ruta? Entonces puede marcar "Estoy a salvo". */
export function isLastStep(steps: EscapeStep[], currentStep: number): boolean {
  return currentStep >= steps.length - 1;
}

/** Zona segura donde termina la ruta (la más cercana al último punto). */
export function routeSafeZone(commune: CommuneData) {
  const end = commune.escapeRoute[commune.escapeRoute.length - 1];
  return [...commune.safeZones].sort(
    (a, b) => Math.hypot(a.x - end.x, a.y - end.y) - Math.hypot(b.x - end.x, b.y - end.y)
  )[0];
}

/** HU-03 CA4: mensaje para avisar a la familia que la persona está a salvo. */
export function familySafeMessage(params: {
  name: string;
  commune: CommuneData;
  time: string;
  language: 'es' | 'en';
}): string {
  const zone = routeSafeZone(params.commune)?.label ?? params.commune.name;
  return params.language === 'es'
    ? `Estoy a salvo en ${zone} (${params.commune.name}) a las ${params.time}. Aviso enviado desde V.I.D.A. — ${params.name}`
    : `I am safe at ${zone} (${params.commune.name}) at ${params.time}. Sent from V.I.D.A. — ${params.name}`;
}

/** Enlaces que abren WhatsApp o la app de SMS con el mensaje ya escrito. */
export function familyShareLinks(message: string) {
  const text = encodeURIComponent(message);
  return {
    whatsapp: `https://wa.me/?text=${text}`,
    sms: `sms:?&body=${text}`,
  };
}

// ---------- HU-04 · Reporte ciudadano ----------

/** El reporte es verificado solo si lo envía un residente (ClaveÚnica). */
export function isVerifiedReporter(user: UserProfile): boolean {
  return user.role === 'resident';
}

export function normalizeAzimuth(deg: number): number {
  return ((Math.round(deg) % 360) + 360) % 360;
}

export function buildCitizenReport(params: {
  user: UserProfile;
  commune: CommuneData;
  azimuthDeg: number;
  note: string;
  hasPhoto: boolean;
  time: string;
  id?: string;
}): PendingValidationItem {
  const { user, commune, note, hasPhoto, time } = params;
  const azimuthDeg = normalizeAzimuth(params.azimuthDeg);
  const text = note.trim() || `Columna de humo visible hacia azimut ${azimuthDeg}°`;
  const verified = isVerifiedReporter(user);
  // Un reporte de visitante llega marcado como NO VERIFICADO y con menor prioridad.
  const tagEs = verified ? '' : 'NO VERIFICADO (cuenta visitante) · ';
  const tagEn = verified ? '' : 'UNVERIFIED (visitor account) · ';
  return {
    id: params.id ?? `rep-${Date.now()}`,
    commune: commune.key,
    type: 'citizen',
    titleEs: `${tagEs}Reporte de Humo · ${user.name} · ${commune.name}`,
    titleEn: `${tagEn}Smoke Report · ${user.name} · ${commune.name}`,
    detailEs: text,
    detailEn: text,
    coords: commune.coords,
    azimuthDeg,
    suggestedLevel: verified ? 2 : 1,
    verified,
    timestamp: time,
    status: 'pending',
    x: commune.userPosition.x,
    y: commune.userPosition.y,
    hasPhoto,
  };
}

// ---------- HU-05 · Números de emergencia en Chile ----------

export const EMERGENCY_NUMBERS = [
  { num: '130', es: 'CONAF', en: 'CONAF' },
  { num: '131', es: 'SAMU', en: 'Ambulance' },
  { num: '132', es: 'Bomberos', en: 'Fire Dept' },
  { num: '133', es: 'Carabineros', en: 'Police' },
] as const;
