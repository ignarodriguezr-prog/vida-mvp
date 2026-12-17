import { describe, expect, it } from 'vitest';
import { EMPTY_PROGRESS, isVerified, recordEvent, SPRINT1_CHECKS, summarize } from './acceptance';

describe('Panel de criterios de aceptación del Sprint 1', () => {
  it('cubre exactamente las historias HU-01 a HU-06', () => {
    expect(SPRINT1_CHECKS.map((s) => s.hu)).toEqual(['HU-01', 'HU-02', 'HU-03', 'HU-04', 'HU-05', 'HU-06']);
  });

  it('parte en cero y cuenta pares (criterio, perfil)', () => {
    const { done, total } = summarize(EMPTY_PROGRESS);
    expect(done).toBe(0);
    // 13 criterios para ambos perfiles + 1 solo del visitante (HU-04: reporte no verificado)
    expect(total).toBe(27);
  });

  it('un evento marca el criterio solo para el perfil que lo hizo', () => {
    const p = recordEvent(EMPTY_PROGRESS, 'visitor', 'registered');
    const c = SPRINT1_CHECKS[0].criteria[0];
    expect(isVerified(p, 'visitor', c)).toBe(true);
    expect(isVerified(p, 'resident', c)).toBe(false);
  });

  it('no duplica eventos repetidos', () => {
    let p = recordEvent(EMPTY_PROGRESS, 'resident', 'report_sent');
    p = recordEvent(p, 'resident', 'report_sent');
    expect(p.resident).toEqual(['report_sent']);
  });

  it('el criterio "no verificado" de HU-04 aplica solo al visitante', () => {
    const unverified = SPRINT1_CHECKS[3].criteria[1];
    const p = recordEvent(EMPTY_PROGRESS, 'resident', 'unverified_report');
    expect(isVerified(p, 'resident', unverified)).toBe(false);
    const v = recordEvent(EMPTY_PROGRESS, 'visitor', 'unverified_report');
    expect(isVerified(v, 'visitor', unverified)).toBe(true);
  });
});
