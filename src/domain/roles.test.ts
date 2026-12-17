import { describe, expect, it } from 'vitest';
import { CITIZEN_ACTIONS, actionsFor, canDo, restrictedActionsFor } from './roles';

describe('Perfiles residente y visitante (matriz de permisos)', () => {
  it('ambos perfiles reciben la alerta, siguen la ruta y usan la guía', () => {
    for (const role of ['resident', 'visitor'] as const) {
      expect(canDo(role, 'receive_alert')).toBe(true); // HU-02
      expect(canDo(role, 'escape_route')).toBe(true); // HU-03
      expect(canDo(role, 'safety_guide')).toBe(true); // HU-05
      expect(canDo(role, 'emergency_calls')).toBe(true); // HU-05
      expect(canDo(role, 'personalize')).toBe(true); // HU-06
    }
  });

  it('ambos reportan humo (HU-04), pero solo el residente registra su hogar (HU-01)', () => {
    expect(canDo('resident', 'report_smoke')).toBe(true);
    expect(canDo('visitor', 'report_smoke')).toBe(true);
    expect(canDo('resident', 'household_conditions')).toBe(true);
    expect(canDo('visitor', 'household_conditions')).toBe(false);
  });

  it('solo el visitante ve la información de su estadía', () => {
    expect(canDo('visitor', 'stay_info')).toBe(true);
    expect(canDo('resident', 'stay_info')).toBe(false);
  });

  it('cada acción restringida explica el motivo al otro perfil', () => {
    for (const role of ['resident', 'visitor'] as const) {
      for (const action of restrictedActionsFor(role)) {
        expect(action.restrictionEs, action.id).toBeTruthy();
        expect(action.restrictionEn, action.id).toBeTruthy();
      }
    }
  });

  it('cada acción está trazada a una historia de usuario', () => {
    for (const action of CITIZEN_ACTIONS) {
      expect(action.hu).toMatch(/^HU-0[1-8]$/);
    }
  });

  it('las acciones del Sprint 1 solo usan HU-01 a HU-06', () => {
    const sprint1 = CITIZEN_ACTIONS.filter((a) => a.sprint === 1);
    expect(sprint1.every((a) => /^HU-0[1-6]$/.test(a.hu))).toBe(true);
  });

  it('los perfiles no tienen exactamente las mismas acciones', () => {
    const r = actionsFor('resident').map((a) => a.id).sort();
    const v = actionsFor('visitor').map((a) => a.id).sort();
    expect(r).not.toEqual(v);
  });
});
