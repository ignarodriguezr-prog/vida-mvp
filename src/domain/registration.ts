import { CitizenRole, CommuneId, RiskConditions, UserProfile } from '../types/vida';

/**
 * HU-01 · Registro, comuna y rol.
 * Reglas de validación del formulario de ingreso, separadas de la interfaz
 * para poder probarlas de forma automática.
 */

export type RegistrationError =
  | 'name_required'
  | 'invalid_rut'
  | 'invalid_email'
  | 'short_password'
  | 'commune_required';

export interface RegistrationForm {
  role: CitizenRole;
  name: string;
  rut?: string;
  email?: string;
  password: string;
  commune: CommuneId | '';
  riskConditions?: RiskConditions;
  stayUntil?: string;
}

export const MIN_PASSWORD_LENGTH = 8;

/** Valida un RUT chileno con su dígito verificador (módulo 11). */
export function isValidChileanRut(rawRut: string): boolean {
  const clean = rawRut.replace(/\./g, '').replace(/-/g, '').toUpperCase().trim();
  if (!/^\d{7,8}[0-9K]$/.test(clean)) return false;
  const body = clean.slice(0, -1);
  const dv = clean.slice(-1);
  let sum = 0;
  let mul = 2;
  for (let i = body.length - 1; i >= 0; i--) {
    sum += Number(body[i]) * mul;
    mul = mul === 7 ? 2 : mul + 1;
  }
  const rem = 11 - (sum % 11);
  const expected = rem === 11 ? '0' : rem === 10 ? 'K' : String(rem);
  return dv === expected;
}

/** Correo con formato básico nombre@dominio.ext */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

/**
 * Devuelve el primer error encontrado o null si el formulario es válido.
 * - Residente: se identifica con RUT (ClaveÚnica).
 * - Visitante: se identifica con correo electrónico.
 */
export function validateRegistration(form: RegistrationForm): RegistrationError | null {
  if (!form.name.trim()) return 'name_required';
  if (form.role === 'resident') {
    if (!isValidChileanRut(form.rut ?? '')) return 'invalid_rut';
  } else if (!isValidEmail(form.email ?? '')) {
    return 'invalid_email';
  }
  if (form.password.length < MIN_PASSWORD_LENGTH) return 'short_password';
  if (!form.commune) return 'commune_required';
  return null;
}

/** Construye el perfil que se guarda en la sesión según el rol elegido. */
export function buildProfile(form: RegistrationForm): UserProfile {
  const isResident = form.role === 'resident';
  return {
    name: form.name.trim(),
    rut: isResident ? form.rut?.trim() : undefined,
    email: isResident ? undefined : form.email?.trim(),
    role: form.role,
    authMethod: isResident ? 'claveunica' : 'email',
    commune: form.commune as CommuneId,
    // Solo el residente registra las condiciones críticas de su hogar.
    riskConditions: isResident
      ? form.riskConditions ?? { reducedMobility: false, elderly: false, pets: false }
      : { reducedMobility: false, elderly: false, pets: false },
    stayUntil: isResident ? undefined : form.stayUntil,
    tutorialCompleted: false,
    certified: false,
  };
}

export const REGISTRATION_ERROR_TEXT: Record<RegistrationError, { es: string; en: string }> = {
  name_required: { es: 'Ingresa tu nombre completo.', en: 'Enter your full name.' },
  invalid_rut: {
    es: 'Ingresa un RUT chileno válido (ej. 18.765.432-7).',
    en: 'Enter a valid Chilean RUT (e.g. 18.765.432-7).',
  },
  invalid_email: { es: 'Ingresa un correo válido.', en: 'Enter a valid email.' },
  short_password: {
    es: 'La contraseña debe tener al menos 8 caracteres.',
    en: 'Password must be at least 8 characters.',
  },
  commune_required: { es: 'Selecciona una comuna.', en: 'Select a commune.' },
};
