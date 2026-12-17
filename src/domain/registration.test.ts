import { describe, expect, it } from 'vitest';
import {
  buildProfile,
  isValidChileanRut,
  isValidEmail,
  validateRegistration,
  RegistrationForm,
} from './registration';

const resident: RegistrationForm = {
  role: 'resident',
  name: 'Camila Rojas',
  rut: '18.765.432-7',
  password: 'Vida2026!',
  commune: 'valparaiso',
  riskConditions: { reducedMobility: false, elderly: true, pets: false },
};

const visitor: RegistrationForm = {
  role: 'visitor',
  name: 'John Smith',
  email: 'john@mail.com',
  password: 'Turista2026',
  commune: 'pucon',
  stayUntil: '2026-12-31',
};

describe('HU-01 · Registro, comuna y rol', () => {
  describe('CA1: valida los datos de ingreso', () => {
    it('acepta un RUT con dígito verificador correcto', () => {
      expect(isValidChileanRut('18.765.432-7')).toBe(true);
      expect(isValidChileanRut('11111111-1')).toBe(true);
    });

    it('rechaza un RUT con dígito verificador incorrecto o mal formado', () => {
      expect(isValidChileanRut('18.765.432-1')).toBe(false);
      expect(isValidChileanRut('abc')).toBe(false);
      expect(isValidChileanRut('')).toBe(false);
    });

    it('valida el formato del correo del visitante', () => {
      expect(isValidEmail('john@mail.com')).toBe(true);
      expect(isValidEmail('john@mail')).toBe(false);
      expect(isValidEmail('sin-arroba.cl')).toBe(false);
    });

    it('exige nombre, contraseña de 8+ caracteres y comuna', () => {
      expect(validateRegistration({ ...resident, name: '  ' })).toBe('name_required');
      expect(validateRegistration({ ...resident, password: '1234567' })).toBe('short_password');
      expect(validateRegistration({ ...resident, commune: '' })).toBe('commune_required');
    });

    it('acepta un formulario completo de residente y de visitante', () => {
      expect(validateRegistration(resident)).toBeNull();
      expect(validateRegistration(visitor)).toBeNull();
    });
  });

  describe('CA2: el rol define cómo se identifica la persona', () => {
    it('el residente se identifica con RUT (ClaveÚnica), no con correo', () => {
      expect(validateRegistration({ ...resident, rut: '' })).toBe('invalid_rut');
      const profile = buildProfile(resident);
      expect(profile.authMethod).toBe('claveunica');
      expect(profile.email).toBeUndefined();
    });

    it('el visitante se identifica con correo, no con RUT', () => {
      expect(validateRegistration({ ...visitor, email: '' })).toBe('invalid_email');
      const profile = buildProfile({ ...visitor, rut: '18.765.432-7' });
      expect(profile.authMethod).toBe('email');
      expect(profile.rut).toBeUndefined();
    });
  });

  describe('CA3: guarda la comuna y las condiciones del hogar', () => {
    it('guarda la comuna elegida para cargar su mapa', () => {
      expect(buildProfile(resident).commune).toBe('valparaiso');
      expect(buildProfile(visitor).commune).toBe('pucon');
    });

    it('solo el residente registra condiciones críticas del hogar', () => {
      expect(buildProfile(resident).riskConditions.elderly).toBe(true);
      const v = buildProfile({
        ...visitor,
        riskConditions: { reducedMobility: true, elderly: true, pets: true },
      });
      expect(v.riskConditions).toEqual({ reducedMobility: false, elderly: false, pets: false });
    });

    it('el visitante guarda la fecha de término de su estadía', () => {
      expect(buildProfile(visitor).stayUntil).toBe('2026-12-31');
      expect(buildProfile(resident).stayUntil).toBeUndefined();
    });

    it('todo perfil nuevo debe hacer el tutorial obligatorio', () => {
      expect(buildProfile(resident).tutorialCompleted).toBe(false);
      expect(buildProfile(visitor).tutorialCompleted).toBe(false);
    });
  });
});
