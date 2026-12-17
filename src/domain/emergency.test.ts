import { describe, expect, it } from 'vitest';
import { COMMUNES } from '../data/communes';
import { UserProfile } from '../types/vida';
import {
  buildCitizenReport,
  EMERGENCY_NUMBERS,
  familySafeMessage,
  familyShareLinks,
  isLastStep,
  routeSafeZone,
  isRule303030,
  normalizeAzimuth,
  remainingMeters,
  shouldPlaySiren,
  shouldShowCriticalAlert,
  vehicleEtaMinutes,
} from './emergency';

const resident: UserProfile = {
  name: 'Camila Rojas',
  rut: '18.765.432-7',
  role: 'resident',
  authMethod: 'claveunica',
  commune: 'valparaiso',
  riskConditions: { reducedMobility: false, elderly: true, pets: false },
  tutorialCompleted: true,
  certified: false,
};

describe('HU-02 · Alerta crítica con sirena y vibración', () => {
  it('CA1: muestra la pantalla roja solo ante un incendio de nivel 3', () => {
    expect(shouldShowCriticalAlert(resident, 3, false)).toBe(true);
    expect(shouldShowCriticalAlert(resident, 2, false)).toBe(false);
    expect(shouldShowCriticalAlert(resident, 0, false)).toBe(false);
  });

  it('CA1: no interrumpe el tutorial obligatorio ni aparece sin sesión', () => {
    expect(shouldShowCriticalAlert({ ...resident, tutorialCompleted: false }, 3, false)).toBe(false);
    expect(shouldShowCriticalAlert(null, 3, false)).toBe(false);
  });

  it('CA2: la sirena suena y se puede silenciar', () => {
    expect(shouldPlaySiren(resident, 3, false, false)).toBe(true);
    expect(shouldPlaySiren(resident, 3, false, true)).toBe(false);
  });

  it('CA2: al cerrar la alerta ("Entendido") la sirena se detiene', () => {
    expect(shouldPlaySiren(resident, 3, true, false)).toBe(false);
  });

  it('la regla 30-30-30 detecta condiciones críticas de propagación', () => {
    expect(isRule303030({ tempC: 32, humidityPct: 25, windKmh: 35, windDir: 'NE' })).toBe(true);
    expect(isRule303030({ tempC: 32, humidityPct: 45, windKmh: 35, windDir: 'NE' })).toBe(false);
  });
});

describe('HU-03 · Mapa y ruta de escape offline', () => {
  const steps = COMMUNES.valparaiso.escapeSteps;
  const total = steps.reduce((a, s) => a + s.distanceMeters, 0);

  it('CA3: calcula la distancia restante según el paso actual', () => {
    expect(remainingMeters(steps, 0)).toBe(total);
    expect(remainingMeters(steps, 1)).toBe(total - steps[0].distanceMeters);
    expect(remainingMeters(steps, steps.length)).toBe(0);
  });

  it('CA3: estima el tiempo en vehículo (mínimo 2 minutos)', () => {
    expect(vehicleEtaMinutes(0)).toBe(2);
    expect(vehicleEtaMinutes(3800)).toBe(10);
    expect(vehicleEtaMinutes(3801)).toBe(11);
  });

  it('CA3: habilita "Estoy a salvo" solo en el último paso', () => {
    expect(isLastStep(steps, 0)).toBe(false);
    expect(isLastStep(steps, steps.length - 1)).toBe(true);
  });

  it('CA1: las 6 comunas tienen ruta con pasos, distancias y zona segura', () => {
    const list = Object.values(COMMUNES);
    expect(list).toHaveLength(6);
    for (const c of list) {
      expect(c.escapeSteps.length, c.name).toBeGreaterThanOrEqual(2);
      expect(c.escapeSteps.every((s) => s.distanceMeters > 0)).toBe(true);
      expect(c.safeZones.length, c.name).toBeGreaterThanOrEqual(1);
      expect(c.escapeRoute.length).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('HU-03 · CA4: avisar a la familia que estoy a salvo', () => {
  const commune = COMMUNES.valparaiso;

  it('usa la zona segura donde termina la ruta', () => {
    expect(routeSafeZone(commune)?.label).toContain('Muelle Barón');
  });

  it('arma un mensaje con nombre, zona segura, comuna y hora', () => {
    const msg = familySafeMessage({ name: 'Camila Rojas', commune, time: '19:40', language: 'es' });
    expect(msg).toContain('Estoy a salvo');
    expect(msg).toContain('Muelle Barón');
    expect(msg).toContain('Valparaíso');
    expect(msg).toContain('19:40');
    expect(msg).toContain('Camila Rojas');
  });

  it('tiene versión en inglés para el visitante extranjero', () => {
    const msg = familySafeMessage({ name: 'John Smith', commune, time: '19:40', language: 'en' });
    expect(msg.startsWith('I am safe')).toBe(true);
  });

  it('genera enlaces de WhatsApp y SMS con el mensaje ya escrito', () => {
    const links = familyShareLinks('Estoy a salvo');
    expect(links.whatsapp).toBe('https://wa.me/?text=Estoy%20a%20salvo');
    expect(links.sms).toBe('sms:?&body=Estoy%20a%20salvo');
  });
});

describe('HU-04 · Reporte ciudadano', () => {
  const commune = COMMUNES.valparaiso;

  it('CA2: registra comuna, coordenadas, hora y azimut', () => {
    const r = buildCitizenReport({
      user: resident,
      commune,
      azimuthDeg: 45,
      note: 'Humo hacia el cerro',
      hasPhoto: true,
      time: '19:20',
      id: 'rep-test',
    });
    expect(r).toMatchObject({
      commune: 'valparaiso',
      coords: commune.coords,
      azimuthDeg: 45,
      timestamp: '19:20',
      status: 'pending',
      type: 'citizen',
      hasPhoto: true,
    });
    expect(r.titleEs).toContain('Camila Rojas');
  });

  it('el reporte de un residente llega verificado', () => {
    const r = buildCitizenReport({ user: resident, commune, azimuthDeg: 10, note: '', hasPhoto: false, time: '19:00' });
    expect(r.verified).toBe(true);
    expect(r.titleEs.startsWith('Reporte de Humo')).toBe(true);
  });

  it('el reporte de un visitante llega marcado NO VERIFICADO y con menor prioridad', () => {
    const visitor: UserProfile = { ...resident, role: 'visitor', authMethod: 'email', rut: undefined, email: 'john@mail.com', name: 'John Smith' };
    const r = buildCitizenReport({ user: visitor, commune, azimuthDeg: 10, note: '', hasPhoto: false, time: '19:00' });
    expect(r.verified).toBe(false);
    expect(r.titleEs).toContain('NO VERIFICADO (cuenta visitante)');
    expect(r.titleEn).toContain('UNVERIFIED');
    expect(r.suggestedLevel).toBe(1);
    expect(r.status).toBe('pending');
  });

  it('queda pendiente de validación por el operador (no alerta sola)', () => {
    const r = buildCitizenReport({ user: resident, commune, azimuthDeg: 10, note: '', hasPhoto: false, time: '19:00' });
    expect(r.status).toBe('pending');
    expect(r.suggestedLevel).toBe(2);
  });

  it('sin descripción, genera un texto automático con el azimut', () => {
    const r = buildCitizenReport({ user: resident, commune, azimuthDeg: 90, note: '  ', hasPhoto: false, time: '19:00' });
    expect(r.detailEs).toBe('Columna de humo visible hacia azimut 90°');
  });

  it('normaliza el azimut entre 0 y 359 grados', () => {
    expect(normalizeAzimuth(360)).toBe(0);
    expect(normalizeAzimuth(-90)).toBe(270);
    expect(normalizeAzimuth(45.4)).toBe(45);
  });
});

describe('HU-05 · Números de emergencia', () => {
  it('CA2: incluye 130, 131, 132 y 133', () => {
    expect(EMERGENCY_NUMBERS.map((n) => n.num)).toEqual(['130', '131', '132', '133']);
  });
});
