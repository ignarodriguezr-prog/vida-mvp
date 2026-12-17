import { CitizenRole } from '../types/vida';

/**
 * Matriz de permisos de los perfiles ciudadanos (residente y visitante).
 * Es la única fuente de verdad: la interfaz y las pruebas la consultan
 * para decidir qué acciones ve cada perfil.
 */

export type CitizenAction =
  | 'receive_alert'
  | 'escape_route'
  | 'safety_guide'
  | 'emergency_calls'
  | 'personalize'
  | 'report_smoke'
  | 'household_conditions'
  | 'stay_info'
  | 'neighbor_mesh';

export interface ActionDefinition {
  id: CitizenAction;
  hu: string;
  sprint: 1 | 2;
  roles: CitizenRole[];
  es: string;
  en: string;
  /** Por qué el otro perfil no tiene esta acción (se muestra en la interfaz). */
  restrictionEs?: string;
  restrictionEn?: string;
}

export const CITIZEN_ACTIONS: ActionDefinition[] = [
  {
    id: 'receive_alert',
    hu: 'HU-02',
    sprint: 1,
    roles: ['resident', 'visitor'],
    es: 'Recibir alerta crítica con sirena y vibración',
    en: 'Receive critical alert with siren and vibration',
  },
  {
    id: 'escape_route',
    hu: 'HU-03',
    sprint: 1,
    roles: ['resident', 'visitor'],
    es: 'Seguir la ruta de escape offline hasta la zona segura',
    en: 'Follow the offline escape route to the safe zone',
  },
  {
    id: 'safety_guide',
    hu: 'HU-05',
    sprint: 1,
    roles: ['resident', 'visitor'],
    es: 'Consultar la guía antes, durante y después',
    en: 'Read the before / during / after guide',
  },
  {
    id: 'emergency_calls',
    hu: 'HU-05',
    sprint: 1,
    roles: ['resident', 'visitor'],
    es: 'Llamar directo a 130, 131, 132 y 133',
    en: 'Call 130, 131, 132 and 133 directly',
  },
  {
    id: 'personalize',
    hu: 'HU-06',
    sprint: 1,
    roles: ['resident', 'visitor'],
    es: 'Cambiar idioma, tema y comuna',
    en: 'Change language, theme and commune',
  },
  {
    id: 'household_conditions',
    hu: 'HU-01',
    sprint: 1,
    roles: ['resident'],
    es: 'Registrar condiciones críticas del hogar',
    en: 'Register critical household conditions',
    restrictionEs: 'Solo residentes: el visitante no tiene un hogar en la comuna.',
    restrictionEn: 'Residents only: visitors have no household in the commune.',
  },
  {
    id: 'report_smoke',
    hu: 'HU-04',
    sprint: 1,
    roles: ['resident'],
    es: 'Enviar reporte de humo con azimut y foto',
    en: 'Send smoke report with bearing and photo',
    restrictionEs:
      'Solo residentes verificados con ClaveÚnica, para evitar falsas alarmas. El visitante avisa llamando al 130 o 132.',
    restrictionEn:
      'Verified residents only (ClaveÚnica) to avoid false alarms. Visitors report by calling 130 or 132.',
  },
  {
    id: 'stay_info',
    hu: 'HU-01',
    sprint: 1,
    roles: ['visitor'],
    es: 'Ver su estadía y el mapa offline de la comuna visitada',
    en: 'See their stay and the offline map of the visited commune',
    restrictionEs: 'Solo visitantes: el residente ya conoce su comuna.',
    restrictionEn: 'Visitors only: residents already know their commune.',
  },
  {
    id: 'neighbor_mesh',
    hu: 'HU-07',
    sprint: 2,
    roles: ['resident'],
    es: 'Red vecinal Bluetooth Mesh (vista previa, Sprint 2)',
    en: 'Bluetooth Mesh neighbor network (preview, Sprint 2)',
    restrictionEs: 'Planificada para el Sprint 2.',
    restrictionEn: 'Planned for Sprint 2.',
  },
];

export function canDo(role: CitizenRole, action: CitizenAction): boolean {
  const def = CITIZEN_ACTIONS.find((a) => a.id === action);
  return Boolean(def && def.roles.includes(role));
}

export function actionsFor(role: CitizenRole): ActionDefinition[] {
  return CITIZEN_ACTIONS.filter((a) => a.roles.includes(role));
}

export function restrictedActionsFor(role: CitizenRole): ActionDefinition[] {
  return CITIZEN_ACTIONS.filter((a) => !a.roles.includes(role));
}

export const ROLE_LABEL: Record<CitizenRole, { es: string; en: string }> = {
  resident: { es: 'Residente', en: 'Resident' },
  visitor: { es: 'Visitante', en: 'Visitor' },
};
