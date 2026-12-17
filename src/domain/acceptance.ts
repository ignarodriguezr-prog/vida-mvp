import { CitizenRole } from '../types/vida';

/**
 * Criterios de aceptación del Sprint 1 (HU-01 a HU-06) que se pueden
 * verificar en vivo durante la demostración, con cada perfil.
 */

export type DemoEvent =
  | 'registered'
  | 'tutorial_done'
  | 'alert_received'
  | 'siren_muted'
  | 'route_viewed'
  | 'safe_confirmed'
  | 'family_notified'
  | 'report_sent'
  | 'unverified_report'
  | 'guide_opened'
  | 'emergency_call'
  | 'language_changed'
  | 'theme_changed'
  | 'commune_changed';

export interface Criterion {
  id: string;
  es: string;
  en: string;
  event: DemoEvent;
  /** Perfiles con los que se debe demostrar este criterio. */
  roles: CitizenRole[];
}

export interface StoryCheck {
  hu: string;
  titleEs: string;
  titleEn: string;
  criteria: Criterion[];
}

const BOTH: CitizenRole[] = ['resident', 'visitor'];

export const SPRINT1_CHECKS: StoryCheck[] = [
  {
    hu: 'HU-01',
    titleEs: 'Registro, comuna y rol',
    titleEn: 'Sign-up, commune and role',
    criteria: [
      { id: '01-1', es: 'Ingresa con su rol y comuna', en: 'Signs in with role and commune', event: 'registered', roles: BOTH },
      { id: '01-2', es: 'Completa el tutorial obligatorio', en: 'Completes mandatory tutorial', event: 'tutorial_done', roles: BOTH },
    ],
  },
  {
    hu: 'HU-02',
    titleEs: 'Alerta crítica',
    titleEn: 'Critical alert',
    criteria: [
      { id: '02-1', es: 'Recibe pantalla roja con sirena', en: 'Gets red screen with siren', event: 'alert_received', roles: BOTH },
      { id: '02-2', es: 'Silencia la sirena', en: 'Mutes the siren', event: 'siren_muted', roles: BOTH },
    ],
  },
  {
    hu: 'HU-03',
    titleEs: 'Mapa y ruta de escape',
    titleEn: 'Map and escape route',
    criteria: [
      { id: '03-1', es: 'Abre el mapa con distancia y tiempo', en: 'Opens map with distance and time', event: 'route_viewed', roles: BOTH },
      { id: '03-2', es: 'Llega y marca "Estoy a salvo"', en: 'Arrives and marks "I am safe"', event: 'safe_confirmed', roles: BOTH },
      { id: '03-3', es: 'Avisa a su familia que está a salvo', en: 'Tells family they are safe', event: 'family_notified', roles: BOTH },
    ],
  },
  {
    hu: 'HU-04',
    titleEs: 'Reporte ciudadano',
    titleEn: 'Citizen report',
    criteria: [
      { id: '04-1', es: 'Envía un reporte con dirección (azimut)', en: 'Sends a bearing report', event: 'report_sent', roles: BOTH },
      { id: '04-2', es: 'El del visitante llega "no verificado"', en: 'Visitor report arrives "unverified"', event: 'unverified_report', roles: ['visitor'] },
    ],
  },
  {
    hu: 'HU-05',
    titleEs: 'Guía y preparación',
    titleEn: 'Guide and preparedness',
    criteria: [
      { id: '05-1', es: 'Consulta la guía en 4 fases', en: 'Reads the 4-phase guide', event: 'guide_opened', roles: BOTH },
      { id: '05-2', es: 'Usa un número de emergencia', en: 'Uses an emergency number', event: 'emergency_call', roles: BOTH },
    ],
  },
  {
    hu: 'HU-06',
    titleEs: 'Idioma, tema y zona',
    titleEn: 'Language, theme and zone',
    criteria: [
      { id: '06-1', es: 'Cambia el idioma', en: 'Changes language', event: 'language_changed', roles: BOTH },
      { id: '06-2', es: 'Cambia el tema', en: 'Changes theme', event: 'theme_changed', roles: BOTH },
      { id: '06-3', es: 'Cambia la comuna', en: 'Changes commune', event: 'commune_changed', roles: BOTH },
    ],
  },
];

export type DemoProgress = Record<CitizenRole, DemoEvent[]>;

export const EMPTY_PROGRESS: DemoProgress = { resident: [], visitor: [] };

export function recordEvent(progress: DemoProgress, role: CitizenRole, event: DemoEvent): DemoProgress {
  if (progress[role].includes(event)) return progress;
  return { ...progress, [role]: [...progress[role], event] };
}

export function isVerified(progress: DemoProgress, role: CitizenRole, c: Criterion): boolean {
  return c.roles.includes(role) && progress[role].includes(c.event);
}

/** Cuenta los pares (criterio, perfil) esperados y los ya demostrados. */
export function summarize(progress: DemoProgress): { done: number; total: number } {
  let done = 0;
  let total = 0;
  for (const story of SPRINT1_CHECKS) {
    for (const c of story.criteria) {
      for (const role of c.roles) {
        total += 1;
        if (isVerified(progress, role, c)) done += 1;
      }
    }
  }
  return { done, total };
}
